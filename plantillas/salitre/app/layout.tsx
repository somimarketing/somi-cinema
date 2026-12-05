import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { site } from "@/content/site.config";
import SmoothScroll from "@/components/smooth-scroll";
import Nav from "@/components/nav";

export const metadata: Metadata = {
  // Sin metadataBase la imagen para compartir salía como http://localhost:3000/...
  // En la vista de Somi la base es xl.somi.city (next.config.ts); en tu sitio, meta.url.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SOMI_ORIGIN ?? (site.meta.url.includes("[DATO]") ? "http://localhost:3000" : site.meta.url)),
  title: site.meta.title,
  description: site.meta.description,
  openGraph: {
    title: site.meta.title,
    description: site.meta.description,
    locale: site.meta.locale,
    type: "website",
    url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`,
    images: [{ url: site.hero.image.src }],
  },
};

export const viewport: Viewport = { themeColor: site.colors.night };

const themeVars = {
  "--night": site.colors.night,
  "--night-soft": site.colors.nightSoft,
  "--salt": site.colors.salt,
  "--salt-deep": site.colors.saltDeep,
  "--ink": site.colors.ink,
  "--ember": site.colors.ember,
  "--tide": site.colors.tide,
  "--font-display": site.fonts.display,
  "--font-text": site.fonts.text,
  "--display-weight": String(site.fonts.displayWeight),
  "--accent-weight": String(site.fonts.accentWeight),
  "--accent-style": site.fonts.accentStyle,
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
          // eslint-disable-next-line @next/next/no-page-custom-font
          <link key={href} rel="stylesheet" href={href} />
        ))}
        <noscript>
          <style>{`.lid{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="grain">
        <SmoothScroll />
        <Nav />
        {children}
      </body>
    </html>
  );
}
