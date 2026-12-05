import type { Metadata, Viewport } from "next";
import { Inter, Newsreader, Geist_Mono } from "next/font/google";
import "./globals.css";
import site from "@/content/site.config";
import SmoothScroll from "@/components/smooth-scroll";

// Respaldos gratuitos por si el kit de Adobe no carga en el dominio.
const sans = Inter({ variable: "--font-fallback", subsets: ["latin"], weight: ["400", "500", "600"] });
const serif = Newsreader({ variable: "--font-serif-fallback", subsets: ["latin"], style: ["italic"], weight: ["400"] });
const mono = Geist_Mono({ variable: "--font-mono-fallback", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  // En la vista de Somi la base es xl.somi.city (next.config.ts); en tu sitio, brand.url.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SOMI_ORIGIN ?? (site.brand.url.includes("[DATO]") ? "http://localhost:3000" : site.brand.url)),
  title: { default: `${site.brand.name} | ${site.brand.tagline}`, template: `%s | ${site.brand.name}` },
  description: site.brand.description,
  openGraph: { images: [site.ogImage], locale: "es_MX", type: "website" },
};

export const viewport: Viewport = { themeColor: site.theme.colors.night };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const c = site.theme.colors;
  const f = site.theme.fonts;
  const vars = {
    "--c-night": c.night, "--c-carbon": c.carbon, "--c-bone": c.bone, "--c-paper": c.paper, "--c-ink": c.ink,
    "--c-muted": c.muted, "--c-muted-light": c.mutedLight, "--c-signal": c.signal, "--c-ember": c.ember, "--c-live": c.live,
    "--f-display": f.display, "--f-text": f.text, "--f-serif": f.serif,
  } as React.CSSProperties;
  return (
    <html lang="es-MX" className={`${sans.variable} ${serif.variable} ${mono.variable} antialiased`} style={vars}>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href={f.adobeKitCss} />
      </head>
      <body className="min-h-screen">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
