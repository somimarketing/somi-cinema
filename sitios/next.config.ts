import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The repository root has its own package-lock.json; build Sitios from this folder.
  turbopack: { root: __dirname },
};

export default nextConfig;
