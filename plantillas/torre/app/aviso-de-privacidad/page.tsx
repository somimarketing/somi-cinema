import type { Metadata } from "next";
import Link from "next/link";
import site from "@/content/site.config";

export const metadata: Metadata = { title: `${site.privacy.title} | ${site.brand.name}` };

/** Aviso de privacidad integral. El texto vive en content/site.config.ts > privacy. */
export default function Privacy() {
  const p = site.privacy;
  return (
    <main className="min-h-[100svh] px-[var(--gutter)] pb-[12vh] pt-[calc(var(--nav-h)+var(--gutter))]">
      <Link href="/" className="label inline-flex h-[26px] items-center rounded-[3px] bg-ink px-3 text-paper transition-opacity hover:opacity-80">
        {p.back}
      </Link>
      <h1 className="display split-xl mt-[14vh]">{p.title}</h1>
      <div className="mt-[8vh] grid grid-cols-12 gap-x-[var(--gutter)] border-t border-ink/10 pt-3">
        <p className="label col-span-12 text-ink md:col-span-3">{p.updated}</p>
        <div className="col-span-12 mt-8 space-y-6 md:col-span-6 md:col-start-7 md:mt-0">
          {p.body.map((b) => (
            <p key={b} className="lead">{b}</p>
          ))}
        </div>
      </div>
    </main>
  );
}
