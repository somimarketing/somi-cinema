import type { Metadata } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/work-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Somi XL · Plantillas",
  description: "Plantillas de sitios web editables con bloques.",
  robots: { index: false, follow: false },
  icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/mwl5cya.css" />
      </head>
      <body className="font-app">{children}</body>
    </html>
  );
}
