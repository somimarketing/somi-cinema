import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { site } from "@/content/site.config";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";

export const metadata: Metadata = {
  // En la vista de Somi la base es xl.somi.city (next.config.ts); en tu sitio, meta.url.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SOMI_ORIGIN ?? (site.meta.url.includes("[DATO]") ? "http://localhost:3000" : site.meta.url)),
  title: site.meta.title,
  description: site.meta.description,
  openGraph: {
    title: site.meta.title,
    description: site.meta.description,
    locale: site.meta.locale,
    type: "website",
    images: [{ url: site.hero.image.src }],
  },
};

export const viewport: Viewport = {
  themeColor: site.colors.paper,
};

const themeVars = {
  "--paper": site.colors.paper,
  "--paper-deep": site.colors.paperDeep,
  "--ink": site.colors.ink,
  "--stone": site.colors.stone,
  "--line": site.colors.line,
  "--accent": site.colors.accent,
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
        <link rel="stylesheet" href={site.fonts.kitUrl} />
      </head>
      <body>
        <SmoothScroll />
        <Header />
        {children}
      </body>
    </html>
  );
}
