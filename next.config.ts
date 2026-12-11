import type { NextConfig } from "next";
import PHOTO_WIDTHS from "./src/lib/photo-widths.json";

const nextConfig: NextConfig = {
  // node:sqlite — встроенный модуль Node.js, не нужно его бандлить
  serverExternalPackages: [],
  poweredByHeader: false,
  // Фотографии готовятся при сборке, а не во время визита — почему, написано в scripts/photos.mjs
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts", deviceSizes: PHOTO_WIDTHS.slice(1), imageSizes: PHOTO_WIDTHS.slice(0, 1) },
  headers: async () => [{ source: "/photos-web/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] }],
};

export default nextConfig;
