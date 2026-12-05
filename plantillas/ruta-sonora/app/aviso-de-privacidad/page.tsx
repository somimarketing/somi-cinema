import type { Metadata } from "next";
import { site, pageUrl } from "@/content/site.config";
import SubpageHeader from "@/components/subpage-header";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const p = site.privacy;
const title = `${p.title} · ${site.brand.name}`;
const description = `Cómo usamos los datos que nos compartes al planear tu viaje con ${site.brand.name}.`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: `${base}/aviso-de-privacidad/`, locale: site.meta.locale, type: "website", images: [{ url: site.hero.image.src }] },
};

/** Aviso de privacidad integral. El texto vive en content/site.config.ts > privacy. */
export default function Privacy() {
  return (
    <main className="min-h-[100svh] bg-caliche text-ink">
      <SubpageHeader />
      <div className="wrap pt-[10vh] pb-[14vh]">
        <h1 className="display text-[clamp(52px,9vw,150px)] leading-[0.88] tracking-[-0.05em]">{p.title}</h1>
        <div className="mt-[8vh] grid md:grid-cols-12 gap-x-6 gap-y-8 border-t border-ink/15 pt-4">
          <p className="label text-ink/80 md:col-span-3">{p.updated}</p>
          <div className="md:col-span-7 md:col-start-5 space-y-10">
            {p.sections.map((s) => (
              <section key={s.title}>
                <h2 className="display text-[clamp(24px,2.2vw,32px)] leading-[1.05] tracking-[-0.02em]">{s.title}</h2>
                <p className="mt-3 text-[17px] leading-[1.6] text-ink/85 max-w-[62ch]">{s.text}</p>
              </section>
            ))}
            <p className="text-[13px] leading-[1.5] text-ink/80 border-t border-ink/15 pt-4 max-w-[62ch]">{p.note}</p>
            <a href={pageUrl("/")} className="inline-flex items-center gap-4 bg-ocotillo-ink text-caliche text-[16px] font-medium px-7 py-4 rounded-[2px] hover:bg-ink transition-colors duration-500">
              {p.back}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
