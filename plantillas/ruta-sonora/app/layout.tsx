import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { site } from "@/content/site.config";
import SmoothScroll from "@/components/smooth-scroll";

// En la vista de Somi (SOMI_VISTA=1) la base es xl.somi.city (next.config.ts); en tu sitio, meta.url.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SOMI_ORIGIN ?? (site.meta.url.includes("[DATO]") ? "http://localhost:3000" : site.meta.url)),
  title: site.meta.title,
  description: site.meta.description,
  openGraph: {
    title: site.meta.title,
    description: site.meta.description,
    url: `${base}/`,
    locale: site.meta.locale,
    type: "website",
    images: [{ url: site.hero.image.src }],
  },
};

export const viewport: Viewport = { themeColor: site.colors.ink };

const c = site.colors;
const themeVars = {
  "--caliche": c.caliche,
  "--caliche-deep": c.calicheDeep,
  "--ink": c.ink,
  "--ink-soft": c.inkSoft,
  "--ocotillo": c.ocotillo,
  "--cortes": c.cortes,
  "--cortes-deep": c.cortesDeep,
  "--dune": c.dune,
  "--font-display": site.fonts.display,
  "--font-text": site.fonts.text,
  "--font-serif": site.fonts.serif,
} as CSSProperties;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX" style={themeVars}>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {site.fonts.stylesheets.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        <noscript>
          <style>{`.rs-loader{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="grain">
        <SmoothScroll />
        {/* La navegación y los sellos de ruta viven en app/page.tsx: sus enlaces son anclas de la portada. */}
        {children}
      </body>
    </html>
  );
}
