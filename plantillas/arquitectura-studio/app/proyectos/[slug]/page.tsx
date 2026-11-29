import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, site } from "@/content/site.config";
import AnimatedTitle from "@/components/AnimatedTitle";
import ParallaxImage from "@/components/ParallaxImage";
import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";

export function generateStaticParams() {
  return site.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return { title: `${p.title} | ${site.brand.name} ${site.brand.suffix}`, description: p.summary };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const idx = site.projects.findIndex((p) => p.slug === slug);
  const next = site.projects[(idx + 1) % site.projects.length];
  const t = site.projectPage;
  const title = project.emphasis ? project.title.replace(project.emphasis, `*${project.emphasis}*`) : project.title;
  const [g1, g2, g3] = project.gallery;

  return (
    <main id="top">
      <section className="wrap pt-32 md:pt-44">
        <Link href="/#obra" className="label !text-ink inline-flex gap-2">
          <span aria-hidden>←</span>
          <span className="link-line">{t.back}</span>
        </Link>
        <div className="mt-10 grid grid-cols-1 gap-y-8 md:mt-16 md:grid-cols-12 md:gap-x-8">
          <AnimatedTitle as="h1" trigger="load" lines={[title]} className="display text-[clamp(3rem,9vw,9rem)] md:col-span-9" />
          <p className="lead text-ink/75 md:col-span-3 md:self-end">{project.summary}</p>
        </div>
      </section>

      <ParallaxImage image={project.cover} priority sizes="100vw" amount={14} className="mt-12 h-[78svh] md:mt-20 md:h-[92svh]" />

      <section className="wrap py-20 md:py-32">
        <div className="grid grid-cols-1 gap-y-12 md:grid-cols-12 md:gap-x-8">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 self-start md:col-span-4 md:grid-cols-1">
            {(Object.keys(t.meta) as (keyof typeof t.meta)[]).map((k) => (
              <div key={k} className="border-t border-line pt-3">
                <dt className="label">{t.meta[k]}</dt>
                <dd className="mt-1 text-[16px]">{project[k]}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-6 md:col-span-7 md:col-start-6">
            {project.body.map((para, i) => (
              <p key={i} className={i === 0 ? "font-display text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[1.2] tracking-[-0.02em]" : "body-copy text-[17px] leading-[1.65] text-ink/75"}>
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap pb-24 md:pb-40">
        <div className="grid grid-cols-1 gap-y-6 md:grid-cols-12 md:gap-x-8 md:gap-y-8">
          {g1 ? (
            <Reveal className="relative aspect-[4/5] overflow-hidden md:col-span-7">
              <Image src={g1.src} alt={g1.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
            </Reveal>
          ) : null}
          {g2 ? (
            <Reveal className="relative aspect-[3/4] overflow-hidden md:col-span-4 md:col-start-9 md:mt-[30vh]">
              <Image src={g2.src} alt={g2.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </Reveal>
          ) : null}
          {g3 ? (
            <ParallaxImage image={g3} sizes="100vw" className="aspect-[16/9] md:col-span-12 md:mt-16" />
          ) : null}
        </div>
      </section>

      <Link href={`/proyectos/${next.slug}`} className="group relative block overflow-hidden bg-ink text-[#f4f1ec]">
        <Image src={next.cover.src} alt="" fill sizes="100vw" className="object-cover opacity-50 transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-105" />
        <div className="wrap relative flex min-h-[70svh] flex-col justify-end pb-12 pt-32">
          <p className="label !text-white/60">{t.next}</p>
          <p className="display mt-4 text-[clamp(2.8rem,8vw,8rem)]">
            {next.title} <span aria-hidden className="inline-block transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-4">→</span>
          </p>
        </div>
      </Link>
      <Footer />
    </main>
  );
}
