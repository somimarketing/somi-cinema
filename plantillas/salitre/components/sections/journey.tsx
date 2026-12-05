"use client";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site.config";
import SplitRise from "@/components/motion/split-rise";

/**
 * Del agua a la mesa: recorrido horizontal fijado en escritorio.
 * En móvil se apila en vertical. Con movimiento reducido en escritorio no se fija:
 * los capítulos van en dos columnas para que ninguno quede fuera de la pantalla.
 */
export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { journey } = site;
  const total = journey.chapters.length;

  useLayoutEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const distance = () => tr.scrollWidth - window.innerWidth;
      const tween = gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setActive(Math.min(total - 1, Math.floor(self.progress * total * 0.999)));
            gsap.set(el.querySelector(".journey-progress"), { scaleX: self.progress });
          },
        },
      });
      el.querySelectorAll<HTMLElement>(".chapter-media").forEach((m) => {
        gsap.fromTo(
          m,
          { xPercent: -10 },
          { xPercent: 10, ease: "none", scrollTrigger: { trigger: m.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } },
        );
      });
      return () => tween.kill();
    });
    mm.add("(max-width: 899px)", () => {
      el.querySelectorAll<HTMLElement>(".chapter-frame").forEach((f) => {
        gsap.fromTo(f, { clipPath: "inset(12% 8% 12% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: f, start: "top 95%", end: "top 35%", scrub: true } });
      });
    });
    const r = () => ScrollTrigger.refresh();
    window.addEventListener("load", r);
    return () => {
      window.removeEventListener("load", r);
      mm.revert();
    };
  }, [total]);

  return (
    <section ref={root} className="relative overflow-hidden bg-night text-salt motion-safe:min-[900px]:h-[100svh]" aria-labelledby="journey-title">
      <div ref={track} className="flex flex-col gap-20 px-[var(--gutter)] py-24 min-[900px]:gap-[5vw] motion-safe:min-[900px]:h-full motion-safe:min-[900px]:w-max motion-safe:min-[900px]:flex-row motion-safe:min-[900px]:items-stretch motion-safe:min-[900px]:py-0 motion-reduce:min-[900px]:grid motion-reduce:min-[900px]:grid-cols-2">
        {/* Columna de título */}
        <div className="flex shrink-0 flex-col justify-between min-[900px]:w-[30vw] motion-safe:min-[900px]:py-[12vh]">
          <div>
            <p className="label mb-8 text-tide">{journey.label}</p>
            <SplitRise id="journey-title" text={journey.title} className="display text-[clamp(48px,6vw,104px)] leading-[0.9] tracking-[-0.045em]" />
          </div>
          <div className="mt-10 hidden motion-safe:min-[900px]:block">
            <div className="flex items-baseline gap-3">
              <span className="display text-[64px] font-extralight leading-none tracking-[-0.04em] tabular-nums">{String(active + 1).padStart(2, "0")}</span>
              <span className="text-[13px] text-tide">/ {String(total).padStart(2, "0")} · {journey.chapters[active].time}</span>
            </div>
          </div>
        </div>

        {journey.chapters.map((c, i) => (
          <article key={c.title} className={`flex shrink-0 flex-col gap-6 min-[900px]:w-[44vw] min-[900px]:justify-center motion-reduce:min-[900px]:w-auto ${i % 2 ? "min-[900px]:pt-[16vh]" : "min-[900px]:pb-[16vh]"}`}>
            <div className="chapter-frame relative aspect-[4/5] w-full overflow-hidden min-[900px]:aspect-auto min-[900px]:h-[58vh]">
              <div className="chapter-media absolute inset-y-0 -left-[12%] -right-[12%]">
                <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 900px) 50vw, 100vw" className="object-cover" />
              </div>
            </div>
            <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2">
              {/* Brasa un poco más clara para texto pequeño sobre noche (4.5:1). */}
              <span className="label text-[color-mix(in_srgb,var(--ember)_88%,var(--salt))]">{c.time}</span>
              <h3 className="display text-[clamp(32px,3.2vw,52px)] leading-none tracking-[-0.035em]">{c.title}</h3>
              <span />
              <p className="max-w-[36ch] text-[15px] leading-relaxed text-salt/70">{c.text}</p>
            </div>
          </article>
        ))}
        <div className="hidden shrink-0 motion-safe:min-[900px]:block min-[900px]:w-[6vw]" aria-hidden="true" />
      </div>
      <div className="absolute inset-x-[var(--gutter)] bottom-8 hidden h-px bg-salt/15 motion-safe:min-[900px]:block" aria-hidden="true">
        <div className="journey-progress h-full origin-left scale-x-0 bg-ember" />
      </div>
    </section>
  );
}
