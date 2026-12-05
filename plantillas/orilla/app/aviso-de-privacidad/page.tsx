import type { Metadata } from "next";
import Link from "next/link";
import site from "@/content/site.config";
import BrandMark from "@/components/brand-mark";

export const metadata: Metadata = { title: `${site.privacyPage.title} | ${site.brand.name}` };

/** Aviso de privacidad integral. El texto vive en content/site.config.ts > privacyPage. */
export default function Privacy() {
  const p = site.privacyPage;
  return (
    <main className="px-gutter min-h-[100svh] bg-salt pb-[clamp(5rem,11vw,10rem)] pt-8 text-ink md:pt-10">
      <Link href="/" className="flex w-max items-center gap-3 md:gap-4">
        <BrandMark height={26} on="light" />
        <span className="display text-[18px] leading-none tracking-[-0.02em] md:text-[21px]">{site.brand.name}</span>
      </Link>
      <div className="mt-[clamp(4rem,12vh,8rem)] grid grid-cols-12 gap-x-6 gap-y-10">
        <p className="label col-span-12 text-muted md:col-span-3">{p.updated}</p>
        <div className="col-span-12 md:col-span-7 md:col-start-5">
          <h1 className="display text-[clamp(2.6rem,6vw,5.6rem)]">{p.title}</h1>
          <div className="mt-12 space-y-6">
            {p.body.map((b) => (
              <p key={b} className="max-w-[60ch] text-[17px] leading-[1.6] text-ink/80">{b}</p>
            ))}
          </div>
          <Link href="/" className="label mt-14 inline-flex h-12 items-center rounded-[2px] bg-sea px-6 text-foam transition-colors duration-500 hover:bg-accent">
            {p.back}
          </Link>
        </div>
      </div>
    </main>
  );
}
