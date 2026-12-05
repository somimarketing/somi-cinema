import type { NextConfig } from "next";

// SOMI_VISTA=1 npm run build exporta una vista estática en out/, servida bajo
// /plantillas/orilla/. Sin la variable es una app Next normal.
const vista = process.env.SOMI_VISTA === "1";
const base = "/plantillas/orilla";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80, 82],
    remotePatterns: [
      { protocol: "https", hostname: "images.pexels.com" },
    ],
    ...(vista ? { unoptimized: true } : {}),
  },
  ...(vista
    ? {
        output: "export" as const,
        basePath: base,
        trailingSlash: true,
        productionBrowserSourceMaps: false,
        // NEXT_PUBLIC_SOMI_ORIGIN: dominio de la vista, para que la imagen para redes sea una URL completa que sí carga.
        env: { NEXT_PUBLIC_SOMI_VISTA: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_PUBLIC_SOMI_ORIGIN: "https://xl.somi.city" },
      }
    : {}),
  turbopack: {
    // En la vista la raíz es esta carpeta, para que no se cuelen rutas locales en el JS.
    ...(vista ? { root: process.cwd() } : {}),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
