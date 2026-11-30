import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // node:sqlite — встроенный модуль Node.js, не нужно его бандлить
  serverExternalPackages: [],
  poweredByHeader: false,
};

export default nextConfig;
