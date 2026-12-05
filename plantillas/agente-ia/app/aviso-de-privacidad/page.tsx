import type { Metadata } from "next";
import Link from "next/link";
import site from "@/content/site.config";
import { Mark } from "@/components/nav";

export const metadata: Metadata = { title: site.privacyPage.title };

/** Aviso de privacidad integral. El texto vive en content/site.config.ts > privacyPage. */
export default function Privacy() {
  const p = site.privacyPage;
  return (
    <main className="wrap min-h-screen pb-28 pt-10 md:pb-40 md:pt-14">
      <Link href="/" className="flex w-max items-center gap-2.5 text-[17px] font-medium tracking-[-0.02em] text-bone">
        <Mark />
        {site.brand.name}
      </Link>
      <div className="mt-20 max-w-[44rem] md:mt-28">
        <h1 className="t-h2 text-bone">{p.title}</h1>
        <p className="label mt-6">{p.updated}</p>
        <div className="mt-12 space-y-6">
          {p.body.map((b) => (
            <p key={b} className="t-lead text-bone/70">{b}</p>
          ))}
        </div>
        <Link href="/" className="btn btn-line mt-14">{p.back}</Link>
      </div>
    </main>
  );
}
