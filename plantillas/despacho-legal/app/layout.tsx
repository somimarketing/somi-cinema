import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import site from "@/content/site.config";
import SmoothScroll from "@/components/smooth-scroll";
import Header from "@/components/header";
import Footer from "@/components/footer";

const fallback = Inter_Tight({ variable: "--font-fallback", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.brand.url.includes("[DATO]") ? "http://localhost:3000" : site.brand.url),
  title: { default: `${site.brand.name} | ${site.brand.tagline}`, template: `%s | ${site.brand.name}` },
  description: site.brand.description,
  openGraph: { images: [site.images.ogImage], locale: "es_MX", type: "website" },
};

export const viewport: Viewport = { themeColor: site.theme.colors.paper };

export default function RootLayout({ children }: LayoutProps<"/">) {
  const c = site.theme.colors;
  const f = site.theme.fonts;
  const vars = {
    "--c-paper": c.paper, "--c-ink": c.ink, "--c-mist": c.mist, "--c-line": c.line,
    "--c-muted": c.muted, "--c-accent": c.accent, "--c-night": c.night, "--c-black": c.black,
    "--f-display": f.display, "--f-text": f.text,
  } as React.CSSProperties;
  return (
    <html lang="es-MX" className={`${fallback.variable} antialiased`} style={vars}>
      <head>
        {f.adobeKitCss ? (
          <>
            <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
            {/* eslint-disable-next-line @next/next/no-css-tags */}
            <link rel="stylesheet" href={f.adobeKitCss} />
          </>
        ) : null}
      </head>
      <body className="min-h-screen">
        <SmoothScroll />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
