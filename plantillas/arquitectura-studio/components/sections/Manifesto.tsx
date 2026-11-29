import { site } from "@/content/site.config";
import ScrollReveal from "@/components/motion/ScrollReveal";
import ParallaxImage from "@/components/ParallaxImage";

export default function Manifesto() {
  const m = site.manifesto;
  return (
    <section id="estudio" className="wrap pt-28 pb-24 md:pt-44 md:pb-40">
      <div className="grid grid-cols-1 gap-y-8 md:grid-cols-12 md:gap-x-8">
        <p className="label md:col-span-3">{m.label}</p>
        <ScrollReveal
          containerClassName="md:col-span-9"
          textClassName="font-display font-normal tracking-[-0.02em] [word-spacing:0.05em] leading-[1.12] text-[clamp(1.75rem,3.6vw,3.6rem)] text-ink [text-wrap:pretty]"
          baseOpacity={0.14}
          enableBlur={false}
          baseRotation={0}
          stagger={0.04}
          wordAnimationEnd="center center"
        >
          {m.statement}
        </ScrollReveal>
      </div>

      <div className="mt-24 grid grid-cols-1 gap-y-12 md:mt-40 md:grid-cols-12 md:gap-x-8">
        <ParallaxImage
          image={m.image}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="aspect-[4/3] md:col-span-6 md:col-start-1"
        />
        <div className="flex flex-col justify-between gap-12 md:col-span-5 md:col-start-8">
          <div className="grid gap-6 text-[17px] leading-[1.6] text-ink/80">
            {m.columns.map((c, i) => (
              <p key={i} className="body-copy">
                {c}
              </p>
            ))}
          </div>
          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5">
            {m.facts.map((f) => (
              <div key={f.label}>
                <dt className="label">{f.label}</dt>
                <dd className="mt-2 font-display text-[clamp(1.4rem,2.2vw,2rem)] tracking-[-0.02em] tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
