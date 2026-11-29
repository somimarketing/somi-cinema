import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import site from "@/content/site.config";
import StaggeredText from "@/components/motion/staggered-text";
import { Label } from "@/components/ui/label";
import { BlockButton } from "@/components/ui/button";
import { Blinds } from "@/components/ui/blinds";
import Closing from "@/components/closing";

export function generateStaticParams() {
  return site.team.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/equipo/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = site.team.find((x) => x.slug === slug);
  return m ? { title: `${m.name}, ${m.role}` } : {};
}

export default async function MemberPage({ params }: PageProps<"/equipo/[slug]">) {
  const { slug } = await params;
  const m = site.team.find((x) => x.slug === slug);
  if (!m) notFound();
  const p = site.teamPage;
  const areas = m.areas.map((s) => site.areas.find((a) => a.slug === s)).filter(Boolean);
  return (
    <>
      <section className="gx pt-[calc(var(--header-h)+8px)]">
        <StaggeredText as="h1" text={m.role} segmentBy="words" delay={80} duration={1} direction="bottom" blur={false} className="t-giant" />
      </section>
      <section className="gx mt-[12vh] grid grid-cols-1 md:grid-cols-2">
        <div className="flex flex-col border-t border-line py-[14px] md:border-r md:pr-[10px]">
          <Label>{m.name}</Label>
          <div className="t-body mt-[40px] max-w-[44ch] space-y-4">{m.bio.map((b) => <p key={b}>{b}</p>)}</div>
          <dl className="mt-[60px] t-small md:mt-auto md:pt-[80px]">
            <div className="grid grid-cols-3 gap-4 border-t border-line py-[12px]"><dt className="text-muted">{p.cedulaLabel}</dt><dd className="col-span-2">{m.cedula}</dd></div>
            <div className="grid grid-cols-3 gap-4 border-t border-line py-[12px]"><dt className="text-muted">{p.educationLabel}</dt><dd className="col-span-2 space-y-1">{m.education.map((e) => <p key={e}>{e}</p>)}</dd></div>
            <div className="grid grid-cols-3 gap-4 border-t border-line py-[12px]"><dt className="text-muted">{p.areasLabel}</dt><dd className="col-span-2 space-y-1">{areas.map((a) => <p key={a!.slug}><Link href={`/areas/${a!.slug}`} className="u-link">{a!.title}</Link></p>)}</dd></div>
            <div className="grid grid-cols-3 gap-4 border-y border-line py-[12px]"><dt className="text-muted">{site.home.founder.socialsLabel}</dt><dd className="col-span-2">{m.links.map((l) => <a key={l.href} href={l.href} className="u-link" target="_blank" rel="noreferrer">{l.label}</a>)}</dd></div>
          </dl>
          <div className="mt-[40px] grid grid-cols-1 gap-[10px] sm:grid-cols-2">
            <BlockButton href="/contacto">{site.nav.cta.label}</BlockButton>
            <BlockButton href="/equipo" variant="white" className="border border-line">{p.backLabel}</BlockButton>
          </div>
        </div>
        <figure className="border-t border-line py-[14px] md:pl-[10px]">
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image src={m.image} alt={m.name} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-[50%_20%]" />
            <Blinds count={11} className="absolute inset-x-0 bottom-0 h-[26%]" />
          </div>
          <figcaption className="t-small mt-2 text-muted">{m.caption}</figcaption>
        </figure>
      </section>
      <div className="h-[140px]" />
      <Closing />
    </>
  );
}
