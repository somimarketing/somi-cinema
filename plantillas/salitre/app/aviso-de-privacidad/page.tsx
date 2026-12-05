import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site.config";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const slash = process.env.NEXT_PUBLIC_SOMI_VISTA === "1" ? "/" : "";

export const metadata: Metadata = {
  title: `${site.privacy.title} · ${site.brand.name}`,
  description: `${site.privacy.title} de ${site.brand.name}: qué datos usamos al reservar y cómo ejercer tus derechos.`,
  openGraph: {
    title: `${site.privacy.title} · ${site.brand.name}`,
    locale: site.meta.locale,
    type: "website",
    url: `${base}/aviso-de-privacidad${slash}`,
    images: [{ url: site.hero.image.src }],
  },
};

/** Aviso de privacidad integral. El texto vive en content/site.config.ts > privacy. */
export default function Privacy() {
  const p = site.privacy;
  return (
    <main className="min-h-[100svh] bg-salt text-ink">
      <div className="wrap grid grid-cols-12 gap-x-6 pb-[clamp(96px,14vh,180px)] pt-[clamp(128px,20vh,220px)]">
        <div className="col-span-12 md:col-span-5">
          <p className="label mb-8 text-ink/70">{p.updated}</p>
          <h1 className="display text-[clamp(48px,6vw,104px)] leading-[0.9] tracking-[-0.045em]">{p.title}</h1>
          <Link href="/" className="link-draw mt-10 inline-block text-[14px]">{p.back}</Link>
        </div>
        <div className="col-span-12 mt-16 md:col-span-6 md:col-start-7 md:mt-0">
          {p.sections.map((s) => (
            <section key={s.title} className="border-t border-ink/15 py-8">
              <h2 className="display text-[clamp(22px,2vw,28px)] font-normal leading-[1.15] tracking-[-0.02em]">{s.title}</h2>
              <div className="mt-4 grid gap-4 text-[16px] leading-relaxed text-ink/80">
                {s.body.map((b) => (
                  <p key={b}>{b}</p>
                ))}
              </div>
            </section>
          ))}
          <p className="border-t border-ink/15 pt-6 text-[13px] leading-relaxed text-ink/70">{p.fine}</p>
        </div>
      </div>
    </main>
  );
}
