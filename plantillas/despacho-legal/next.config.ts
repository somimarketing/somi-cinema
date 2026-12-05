import type { NextConfig } from "next";

// SOMI_VISTA=1 npm run build exporta una vista estática en out/, servida bajo
// /plantillas/despacho-legal/. Sin la variable es una app Next normal.
const vista = process.env.SOMI_VISTA === "1";
const base = "/plantillas/despacho-legal";

const nextConfig: NextConfig = {
  // La exportación estática no admite prerender parcial: se apagan en la vista.
  cacheComponents: !vista,
  partialPrefetching: !vista,
  ...(vista
    ? {
        output: "export" as const,
        basePath: base,
        trailingSlash: true,
        images: { unoptimized: true },
        productionBrowserSourceMaps: false,
        env: { NEXT_PUBLIC_SOMI_VISTA: "1", NEXT_PUBLIC_BASE_PATH: base },
      }
    : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
