import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site.config";
import AnimatedTitle from "@/components/AnimatedTitle";
import Reveal from "@/components/Reveal";

/* Composición editorial: posición y proporción de cada tarjeta (se repite cada 6 proyectos). */
const layout = [
  { col: "md:col-span-7", ratio: "aspect-[4/5]", offset: "" },
  { col: "md:col-span-4 md:col-start-9", ratio: "aspect-[4/5]", offset: "md:mt-[38vh]" },
  { col: "md:col-span-5 md:col-start-2", ratio: "aspect-[3/4]", offset: "md:mt-24" },
  { col: "md:col-span-5 md:col-start-8", ratio: "aspect-[4/5]", offset: "md:mt-[26vh]" },
  { col: "md:col-span-4", ratio: "aspect-[3/4]", offset: "md:mt-10" },
  { col: "md:col-span-7 md:col-start-6", ratio: "aspect-[5/4]", offset: "md:mt-[20vh]" },
];

export default function Work() {
  const { work, projects } = site;
  return (
    <section id="obra" className="wrap pb-28 md:pb-44">
      <div className="grid grid-cols-1 gap-y-6 border-t border-line pt-6 md:grid-cols-12 md:gap-x-8">
        <p className="label md:col-span-3">{work.label}</p>
        <AnimatedTitle lines={[work.title]} className="h-section md:col-span-9" />
      </div>

      <div className="mt-16 grid grid-cols-1 gap-y-16 md:mt-28 md:grid-cols-12 md:gap-x-8 md:gap-y-0">
        {projects.map((p, i) => {
          const l = layout[i % layout.length];
          return (
            <article key={p.slug} className={`${l.col} ${l.offset}`}>
              <Link href={`/proyectos/${p.slug}`} className="group block" aria-label={`${work.cta}: ${p.title}`}>
                <Reveal className={`relative overflow-hidden bg-paper-deep ${l.ratio}`}>
                  <Image
                    src={p.cover.src}
                    alt={p.cover.alt}
                    fill
                    sizes="(min-width: 768px) 55vw, 100vw"
                    className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-[1.045]"
                  />
                  <span className="absolute inset-0 bg-ink/0 transition-colors duration-700 group-hover:bg-ink/10" />
                </Reveal>
                <div className="mt-4 flex items-baseline justify-between gap-6">
                  <h3 className="font-display text-[clamp(1.4rem,2vw,1.9rem)] leading-[1.1] tracking-[-0.02em]">
                    <span className="mr-3 align-top text-[13px] tracking-normal text-stone tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {p.title}
                  </h3>
                  <p className="label shrink-0 text-right">
                    {p.typology}
                    <span className="hidden sm:inline"> · {p.year}</span>
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-[1fr_auto] items-end gap-6">
                  <p className="body-copy max-w-[44ch] text-[15px] leading-[1.55] text-ink/70">{p.summary}</p>
                  <span className="label !text-ink flex items-center gap-2 whitespace-nowrap">
                    <span className="link-line">{work.cta}</span>
                    <span aria-hidden className="transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
