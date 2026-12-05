param(
  [string]$ServerUrl = ""
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$webRoot = Split-Path -Parent $root
$outDir = Join-Path $webRoot "out"
$sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
$jbr = "C:\Program Files\Android\Android Studio\jbr"
$androidJar = Join-Path $sdk "platforms\android-37.0\android.jar"
$buildTools = Join-Path $sdk "build-tools\36.0.0"

$aapt2 = Join-Path $buildTools "aapt2.exe"
$d8 = Join-Path $buildTools "d8.bat"
$zipalign = Join-Path $buildTools "zipalign.exe"
$apksigner = Join-Path $buildTools "apksigner.bat"
$javac = Join-Path $jbr "bin\javac.exe"
$keytool = Join-Path $jbr "bin\keytool.exe"

if (-not (Test-Path $outDir)) {
  throw "Missing Next.js static export folder: $outDir"
}

$buildDir = Join-Path $root "build"
$resFlatDir = Join-Path $buildDir "res_flat"
$genDir = Join-Path $buildDir "gen"
$classesDir = Join-Path $buildDir "classes"
$dexDir = Join-Path $buildDir "dex"
$assetsWebDir = Join-Path $root "assets\web"

if (Test-Path $buildDir) { Remove-Item $buildDir -Recurse -Force }
if (Test-Path (Join-Path $root "assets")) { Remove-Item (Join-Path $root "assets") -Recurse -Force }

New-Item -ItemType Directory -Force -Path $resFlatDir, $genDir, $classesDir, $dexDir, $assetsWebDir | Out-Null

Write-Host "[1/6] Generating launcher icons from narrator-owl.png..."
Add-Type -AssemblyName System.Drawing
$iconSrcPath = Join-Path $webRoot "public\images\narrator-owl.png"
$srcImg = [System.Drawing.Image]::FromFile($iconSrcPath)
$densities = @{
  "mipmap-mdpi"    = 48
  "mipmap-hdpi"    = 72
  "mipmap-xhdpi"   = 96
  "mipmap-xxhdpi"  = 144
  "mipmap-xxxhdpi" = 192
}
foreach ($d in $densities.Keys) {
  $size = $densities[$d]
  $dir = Join-Path $root "res\$d"
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($srcImg, 0, 0, $size, $size)
  $g.Dispose()
  $bmp.Save((Join-Path $dir "ic_launcher.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}
$srcImg.Dispose()

Write-Host "[2/6] Staging static web export assets and server-config.json..."
Copy-Item -Path "$outDir\*" -Destination $assetsWebDir -Recurse -Force
$serverConfigJson = @{ serverUrl = $ServerUrl; fallbackToOffline = $true } | ConvertTo-Json -Compress
[System.IO.File]::WriteAllText((Join-Path $root "assets\server-config.json"), $serverConfigJson, [System.Text.UTF8Encoding]::new($false))

Write-Host "[3/6] Compiling Android resources with aapt2..."
& $aapt2 compile --dir (Join-Path $root "res") -o (Join-Path $resFlatDir "compiled_res.zip")
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed" }

$unalignedApk = Join-Path $buildDir "app-unaligned.apk"
& $aapt2 link `
  -I $androidJar `
  --manifest (Join-Path $root "AndroidManifest.xml") `
  --java $genDir `
  -o $unalignedApk `
  (Join-Path $resFlatDir "compiled_res.zip") `
  --auto-add-overlay
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed" }

Write-Host "[4/6] Compiling Java sources..."
$javaFiles = @(
  (Get-ChildItem -Path (Join-Path $root "src") -Recurse -Filter "*.java" | Select-Object -ExpandProperty FullName),
  (Get-ChildItem -Path $genDir -Recurse -Filter "*.java" | Select-Object -ExpandProperty FullName)
) | ForEach-Object { $_ }

& $javac --release 17 -encoding UTF-8 -classpath $androidJar -d $classesDir @javaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "[5/6] Converting bytecode to DEX..."
$classFiles = Get-ChildItem -Path $classesDir -Recurse -Filter "*.class" | Select-Object -ExpandProperty FullName
$env:JAVA_HOME = $jbr
& $d8 --min-api 24 --lib $androidJar --output $dexDir @classFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($unalignedApk, [System.IO.Compression.ZipArchiveMode]::Update)
$dexFile = Join-Path $dexDir "classes.dex"
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $dexFile, "classes.dex", [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null

$assetsRoot = Join-Path $root "assets"
$assetFiles = Get-ChildItem -Path $assetsRoot -Recurse -File
foreach ($af in $assetFiles) {
  $rel = $af.FullName.Substring($assetsRoot.Length + 1).Replace('\', '/')
  $entryName = "assets/$rel"
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $af.FullName, $entryName, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
$zip.Dispose()

Write-Host "[6/6] Aligning and signing APK..."
$alignedApk = Join-Path $buildDir "app-aligned.apk"
& $zipalign -f -p 4 $unalignedApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

$keystore = Join-Path $env:TEMP "ghesseh-phase0-debug.keystore"
if (-not (Test-Path $keystore)) {
  & $keytool -genkeypair -v -keystore $keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Ghesseh Prototype,O=Ghesseh,C=IR"
  if ($LASTEXITCODE -ne 0) { throw "keytool failed" }
}

$finalApk = Join-Path $webRoot "ghesseh-prototype.apk"
& $apksigner sign --ks $keystore --ks-pass pass:android --key-pass pass:android --out $finalApk $alignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

& $apksigner verify --verbose $finalApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

$info = Get-Item $finalApk
Write-Host "SUCCESS: $($info.FullName) ($($info.Length) bytes)"
