import type { NextConfig } from "next";

const isCapacitorExport = process.env.CAPACITOR_EXPORT === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(isCapacitorExport ? { output: "export", trailingSlash: true } : {}),
  ...(basePath ? { basePath } : {}),
  images: {
    unoptimized: isCapacitorExport,
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
