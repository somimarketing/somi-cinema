import type { Metadata } from "next";
import site from "@/content/site.config";
import Link from "next/link";
import { Dato } from "@/components/ui";

export const metadata: Metadata = { title: site.privacy.title };

export default function Privacy() {
  const p = site.privacy;
  return (
    <main className="gx mx-auto max-w-[900px] pb-32 pt-28 md:pt-40">
      <Link href="/" className="t-small u-link">{p.back}</Link>
      <h1 className="t-display mt-10">{p.title}</h1>
      <p className="t-label mt-6 text-muted"><Dato text={p.updated} /></p>
      <div className="mt-12 space-y-6">
        {p.body.map((b, i) => (
          <p key={i} className="t-body text-ink/85"><Dato text={b} /></p>
        ))}
      </div>
    </main>
  );
}
