import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import site from "@/content/site.config";
import SmoothScroll from "@/components/smooth-scroll";
import MotionDirector from "@/components/motion/motion-director";

const text = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

const hasUrl = !site.brand.url.includes("[DATO]");
// En la vista de Somi la imagen para redes debe apuntar a xl.somi.city, donde se sirve la vista;
// en tu sitio usa brand.url.
const vista = process.env.NEXT_PUBLIC_SOMI_VISTA === "1";

export const metadata: Metadata = {
  metadataBase: new URL(vista ? "https://xl.somi.city" : hasUrl ? site.brand.url : "http://localhost:3420"),
  title: { default: `${site.brand.name} · ${site.brand.descriptor}`, template: `%s · ${site.brand.name}` },
  description: site.brand.description,
  openGraph: { images: [site.hero.image.src], locale: "es_MX", type: "website" },
};

export const viewport: Viewport = { themeColor: site.theme.colors.porcelain };

/* Antes de pintar: activa los estados iniciales de animación solo si hay JS
   y el usuario no pidió movimiento reducido. Sin JS todo queda visible. */
const motionBoot = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion');setTimeout(function(){document.documentElement.classList.add('motion-safe-timeout')},4000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const c = site.theme.colors;
  const vars = {
    "--c-porcelain": c.porcelain, "--c-shell": c.shell, "--c-ink": c.ink, "--c-muted": c.muted,
    "--c-line": c.line, "--c-olive": c.olive, "--c-olive-soft": c.oliveSoft, "--c-accent": c.accent, "--c-pearl": c.pearl,
    "--c-accent-text": c.accentText, "--c-accent-text-dark": c.accentTextDark,
  } as React.CSSProperties;
  return (
    <html lang="es-MX" className={text.variable} style={vars} suppressHydrationWarning>
      <head>
        {/* Neue Haas Grotesk Display, del kit de Adobe Fonts de Somi XL (no se aloja aquí). */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/mwl5cya.css" />
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
      </head>
      <body className="min-h-screen">
        <SmoothScroll />
        <MotionDirector />
        {children}
      </body>
    </html>
  );
}
