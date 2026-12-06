package ir.ghesseh.prototype;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String VIRTUAL_HOST = "appassets.androidplatform.net";
    private static final String OFFLINE_URL = "https://" + VIRTUAL_HOST + "/";
    private static final String PREFS_NAME = "ghesseh_server_prefs_v2";
    private static final String KEY_SERVER_URL = "custom_server_url";
    private static final int FILE_CHOOSER_REQUEST = 1001;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private String defaultServerUrl = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        defaultServerUrl = readDefaultServerUrl();

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#1F5C4A"));

        webView = new WebView(this);
        root.addView(
                webView,
                new FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);

        root.setOnApplyWindowInsetsListener(
                new View.OnApplyWindowInsetsListener() {
                    @Override
                    @SuppressWarnings("deprecation")
                    public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                            android.graphics.Insets bars =
                                    insets.getInsets(
                                            WindowInsets.Type.systemBars()
                                                    | WindowInsets.Type.displayCutout());
                            v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                        } else {
                            v.setPadding(
                                    insets.getSystemWindowInsetLeft(),
                                    insets.getSystemWindowInsetTop(),
                                    insets.getSystemWindowInsetRight(),
                                    insets.getSystemWindowInsetBottom());
                        }
                        return insets;
                    }
                });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);

        webView.addJavascriptInterface(new NativeBridge(), "GhessehNativeBridge");

        final AssetManager assets = getAssets();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            try {
                ServiceWorkerController.getInstance()
                        .setServiceWorkerClient(
                                new ServiceWorkerClient() {
                                    @Override
                                    public WebResourceResponse shouldInterceptRequest(
                                            WebResourceRequest request) {
                                        return interceptLocalAsset(assets, request);
                                    }
                                });
            } catch (Exception ignored) {
            }
        }

        webView.setWebViewClient(
                new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(
                            WebView view, WebResourceRequest request) {
                        Uri uri = request.getUrl();
                        if (uri == null) return false;

                        String host = uri.getHost();
                        String activeUrl = getActiveServerUrl();
                        Uri activeUri = activeUrl.isEmpty() ? null : Uri.parse(activeUrl);

                        if (VIRTUAL_HOST.equalsIgnoreCase(host)) {
                            return false;
                        }
                        if (activeUri != null
                                && activeUri.getHost() != null
                                && activeUri.getHost().equalsIgnoreCase(host)) {
                            return false;
                        }
                        try {
                            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                            startActivity(intent);
                        } catch (Exception ignored) {
                        }
                        return true;
                    }

                    @Override
                    public WebResourceResponse shouldInterceptRequest(
                            WebView view, WebResourceRequest request) {
                        WebResourceResponse local = interceptLocalAsset(assets, request);
                        if (local != null) {
                            return local;
                        }
                        return super.shouldInterceptRequest(view, request);
                    }

                    @Override
                    public void onReceivedError(
                            WebView view, WebResourceRequest request, WebResourceError error) {
                        super.onReceivedError(view, request, error);
                        if (request != null && request.isForMainFrame()) {
                            Uri failedUri = request.getUrl();
                            if (failedUri != null
                                    && !VIRTUAL_HOST.equalsIgnoreCase(failedUri.getHost())) {
                                view.post(() -> view.loadUrl(OFFLINE_URL));
                            } else if (failedUri != null && error != null) {
                                final String desc = String.valueOf(error.getDescription());
                                final int code = error.getErrorCode();
                                view.post(
                                        () -> {
                                            String diag =
                                                    "<html dir='rtl' lang='fa'><body style='font-family:sans-serif;padding:24px;background:#FBF6EE;color:#2B2420'>"
                                                            + "<h3>خطای WebView</h3><p>Code: "
                                                            + code
                                                            + " | "
                                                            + desc
                                                            + "</p></body></html>";
                                            view.loadDataWithBaseURL(
                                                    null, diag, "text/html", "UTF-8", null);
                                        });
                            }
                        }
                    }
                });

        webView.setWebChromeClient(
                new WebChromeClient() {
                    @Override
                    public boolean onShowFileChooser(
                            WebView view,
                            ValueCallback<Uri[]> filePathCallback,
                            FileChooserParams fileChooserParams) {
                        if (MainActivity.this.filePathCallback != null) {
                            MainActivity.this.filePathCallback.onReceiveValue(null);
                        }
                        MainActivity.this.filePathCallback = filePathCallback;
                        try {
                            Intent intent = fileChooserParams.createIntent();
                            startActivityForResult(intent, FILE_CHOOSER_REQUEST);
                            return true;
                        } catch (Exception e) {
                            MainActivity.this.filePathCallback = null;
                            return false;
                        }
                    }
                });

        String target = getActiveServerUrl();
        webView.loadUrl(target.isEmpty() ? OFFLINE_URL : target);
    }

    private WebResourceResponse interceptLocalAsset(
            AssetManager assets, WebResourceRequest request) {
        if (request == null || request.getUrl() == null) {
            return null;
        }
        Uri uri = request.getUrl();
        if (!VIRTUAL_HOST.equalsIgnoreCase(uri.getHost())) {
            return null;
        }

        String rawPath = uri.getPath();
        if (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) {
            rawPath = "/index.html";
        }

        String decodedPath = rawPath;
        try {
            decodedPath = URLDecoder.decode(rawPath, "UTF-8");
        } catch (Exception ignored) {
        }

        String relPath = decodedPath.startsWith("/") ? decodedPath.substring(1) : decodedPath;
        String trimmed = relPath.replaceAll("/+$", "");

        String[] candidates =
                trimmed.isEmpty()
                        ? new String[] {"web/index.html"}
                        : new String[] {
                            "web/" + relPath,
                            "web/" + trimmed,
                            "web/" + trimmed + "/index.html"
                        };

        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "*");
        headers.put("Cache-Control", "no-cache");

        for (String candidate : candidates) {
            try {
                InputStream stream = assets.open(candidate);
                String mime = guessMimeType(candidate);
                String encoding = isTextMime(mime) ? "UTF-8" : null;
                return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
            } catch (IOException ignored) {
            }
        }

        boolean looksLikeStaticAsset = trimmed.contains(".") && !trimmed.endsWith(".html");
        if (!looksLikeStaticAsset) {
            try {
                InputStream fallback = assets.open("web/index.html");
                return new WebResourceResponse("text/html", "UTF-8", 200, "OK", headers, fallback);
            } catch (IOException ignored) {
            }
        }

        return new WebResourceResponse(
                "text/plain",
                "UTF-8",
                404,
                "Not Found",
                headers,
                new ByteArrayInputStream(new byte[0]));
    }

    private String readStreamUtf8(InputStream is) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] data = new byte[8192];
        int n;
        while ((n = is.read(data)) != -1) {
            buffer.write(data, 0, n);
        }
        return new String(buffer.toByteArray(), StandardCharsets.UTF_8);
    }

    private String readDefaultServerUrl() {
        try (InputStream is = getAssets().open("server-config.json")) {
            String json = readStreamUtf8(is);
            JSONObject obj = new JSONObject(json);
            return obj.optString("serverUrl", "").trim();
        } catch (Exception ignored) {
            return "";
        }
    }

    private String getActiveServerUrl() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        if (prefs.contains(KEY_SERVER_URL)) {
            return prefs.getString(KEY_SERVER_URL, "").trim();
        }
        return defaultServerUrl;
    }

    public class NativeBridge {
        @JavascriptInterface
        public boolean isNativeApk() {
            return true;
        }

        @JavascriptInterface
        public String getServerUrl() {
            return getActiveServerUrl();
        }

        @JavascriptInterface
        public String getDefaultServerUrl() {
            return defaultServerUrl;
        }

        @JavascriptInterface
        public void setServerUrl(final String url) {
            final String clean = url == null ? "" : url.trim().replaceAll("/+$", "");
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                    .edit()
                    .putString(KEY_SERVER_URL, clean)
                    .apply();
            runOnUiThread(() -> webView.loadUrl(clean.isEmpty() ? OFFLINE_URL : clean));
        }

        @JavascriptInterface
        public void resetToOffline() {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE)
                    .edit()
                    .putString(KEY_SERVER_URL, "")
                    .apply();
            runOnUiThread(() -> webView.loadUrl(OFFLINE_URL));
        }
    }

    private String guessMimeType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".txt")) return "text/plain";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }

    private boolean isTextMime(String mime) {
        return mime.startsWith("text/")
                || "application/javascript".equals(mime)
                || "application/json".equals(mime)
                || "image/svg+xml".equals(mime);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST && filePathCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
