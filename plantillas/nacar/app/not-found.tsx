import type { Metadata } from "next";
import Link from "next/link";
import site from "@/content/site.config";

export const metadata: Metadata = { title: site.notFound.title };

/** Página 404 en español, con el estilo del aviso de privacidad. */
export default function NotFound() {
  const n = site.notFound;
  return (
    <main className="gx mx-auto max-w-[900px] pb-32 pt-28 md:pt-40">
      <Link href="/" className="t-small u-link">{n.back}</Link>
      <h1 className="t-display mt-10">{n.title}</h1>
      <p className="t-body mt-8 text-ink/85">{n.text}</p>
    </main>
  );
}
