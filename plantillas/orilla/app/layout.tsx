import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import site from "@/content/site.config";

const fallback = Inter({ variable: "--font-fallback", subsets: ["latin"], weight: ["300", "400", "500"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.brand.url.includes("[DATO]") ? "http://localhost:3000" : site.brand.url),
  title: `${site.brand.name} | ${site.brand.descriptor}`,
  description: site.brand.description,
  openGraph: { images: [site.waterline.image.src], locale: "es_MX", type: "website" },
};

export const viewport: Viewport = { themeColor: site.theme.colors.salt };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const c = site.theme.colors;
  const f = site.theme.fonts;
  const vars = {
    "--c-salt": c.salt, "--c-dune": c.dune, "--c-sandstone": c.sandstone, "--c-ink": c.ink, "--c-muted": c.muted, "--c-line": c.line,
    "--c-sky": c.sky, "--c-haze": c.haze, "--c-sea": c.sea, "--c-sea-deep": c.seaDeep, "--c-foam": c.foam, "--c-accent": c.accent, "--c-sun": c.sun,
    "--f-display": f.display, "--f-accent": f.accent, "--f-text": f.text, "--f-label": f.label,
  } as React.CSSProperties;
  return (
    <html lang="es-MX" className={`${fallback.variable} antialiased`} style={vars}>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        {f.adobeKitCss.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
