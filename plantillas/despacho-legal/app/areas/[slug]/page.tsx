import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import site from "@/content/site.config";
import StaggeredText from "@/components/motion/staggered-text";
import { Label } from "@/components/ui/label";
import { BlockButton } from "@/components/ui/button";
import { DotIcon } from "@/components/ui/dot-icon";
import { AreaCard } from "@/components/ui/cards";
import { Blinds } from "@/components/ui/blinds";
import Closing from "@/components/closing";

export function generateStaticParams() {
  return site.areas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/areas/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = site.areas.find((x) => x.slug === slug);
  return a ? { title: a.title, description: a.short } : {};
}

export default async function AreaPage({ params }: PageProps<"/areas/[slug]">) {
  const { slug } = await params;
  const area = site.areas.find((a) => a.slug === slug);
  if (!area) notFound();
  const p = site.areasPage;
  const related = site.areas.filter((a) => a.slug !== slug).slice(0, 3);
  const idx = site.areas.findIndex((a) => a.slug === slug) + 1;
  return (
    <>
      <section className="gx pt-[calc(var(--header-h)+8px)]">
        <StaggeredText as="h1" text={area.title} segmentBy="words" delay={80} duration={1} direction="bottom" blur={false} className="t-giant max-w-[12ch]" />
        <div className="mt-[14vh] grid grid-cols-1 gap-6 pb-[14px] md:grid-cols-2">
          <div className="flex items-center justify-between md:block">
            <Label className="pt-[8px]">{`${String(idx).padStart(2, "0")} / ${p.title}`}</Label>
            <DotIcon pattern={area.icon} className="md:mt-10" />
          </div>
          <p className="t-h2 max-w-[26ch] text-[clamp(26px,2.4vw,36px)] font-medium leading-[1.08]">{area.intro}</p>
        </div>
      </section>

      <section className="relative h-[70vh] min-h-[420px] overflow-hidden">
        <Image src={area.image} alt="" fill priority sizes="100vw" className="object-cover" />
        <Blinds count={12} mode="open" className="absolute inset-x-0 top-0 h-[30%]" offset={["start 70%", "start start"]} />
      </section>

      <section className="gx grid grid-cols-1 gap-10 py-[120px] md:grid-cols-2 md:gap-[10px]">
        <Label>{p.situationsLabel}</Label>
        <ul className="border-t border-line">
          {area.situations.map((s) => (
            <li key={s} className="flex items-center justify-between border-b border-line py-[12px] text-[18px] md:text-[20px]">
              {s}<span className="size-[9px] shrink-0 rounded-full bg-accent" />
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-mist">
        <div className="gx grid grid-cols-1 gap-10 py-[120px] md:grid-cols-2 md:gap-[10px]">
          <Label>{p.approachLabel}</Label>
          <ol className="grid grid-cols-1 gap-[10px]">
            {area.approach.map((s, i) => (
              <li key={s.title} className="rounded-[8px] bg-white">
                <div className="flex items-center justify-between border-b border-mist px-[10px] py-[7px] t-small text-muted">
                  <span>{String(i + 1).padStart(2, "0")}</span><span className="size-[9px] rounded-full bg-line" />
                </div>
                <div className="grid grid-cols-1 gap-3 p-[10px] pb-[40px] md:grid-cols-2">
                  <h3 className="t-h3">{s.title}</h3>
                  <p className="t-small max-w-[36ch]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="gx flex justify-center pb-[120px]">
          <BlockButton href={site.home.areas.cta.href} className="md:w-[calc(33.333%+10px)]">{site.home.areas.cta.label}</BlockButton>
        </div>
      </section>

      <section className="gx py-[120px]">
        <Label className="mb-[14px]">{p.relatedLabel}</Label>
        <div className="grid grid-cols-1 gap-[10px] rounded-[10px] bg-mist p-[10px] sm:grid-cols-3">
          {related.map((a) => (
            <AreaCard key={a.slug} n={site.areas.indexOf(a) + 1} title={a.title} short={a.short} href={`/areas/${a.slug}`} icon={a.icon} cta={site.home.areas.cardLink} />
          ))}
        </div>
      </section>
      <Closing />
    </>
  );
}
