"use client";
import { useEffect, useRef } from "react";
import site from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import RevealWords from "@/components/motion/reveal-words";

/** Cómo comprar: una línea de costa que se dibuja y enciende cada paso al pasar. */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const pr = site.process;

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (c) => {
      const { desktop } = c.conditions as { desktop: boolean };
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]", el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el.querySelector("[data-steps]"), start: desktop ? "top 75%" : "top 70%", end: desktop ? "top 30%" : "bottom 60%", scrub: 0.6 },
      });
      tl.fromTo(el.querySelector("[data-line]"), desktop ? { scaleX: 0 } : { scaleY: 0 }, desktop ? { scaleX: 1 } : { scaleY: 1 }, 0);
      steps.forEach((s, i) => {
        const at = i / steps.length;
        tl.fromTo(s.querySelector("[data-dot]"), { backgroundColor: "rgba(0,0,0,0)", scale: 0.6 }, { backgroundColor: "var(--c-sun)", scale: 1, duration: 0.08 }, at)
          .fromTo(s.querySelectorAll("[data-copy]"), { opacity: 0.25, y: 14 }, { opacity: 1, y: 0, duration: 0.14 }, at);
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} data-nav="light" className="px-gutter relative bg-gradient-to-b from-dune via-salt to-salt py-[clamp(6rem,12vw,11rem)]">
      <div aria-hidden data-rays className="rays" />
      <div className="relative grid grid-cols-12 gap-x-6">
        <p className="label col-span-12 text-muted md:col-span-3">{pr.label}</p>
        <RevealWords text={pr.title} italic={[4, 5]} className="display col-span-12 mt-6 max-w-[16ch] text-[clamp(2.4rem,5vw,5.4rem)] md:col-span-9 md:mt-0" />
      </div>

      <ol data-steps className="relative mt-16 grid gap-12 pl-8 md:mt-24 md:grid-cols-4 md:gap-6 md:pl-0 md:pt-12">
        <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-line md:left-0 md:right-0 md:top-[5px] md:h-px md:w-auto" />
        <span data-line aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px origin-top bg-accent md:left-0 md:right-0 md:top-[5px] md:h-px md:w-auto md:origin-left" />
        {pr.steps.map((s, i) => (
          <li key={s.title} data-step className="relative">
            <span data-dot aria-hidden className="absolute -left-8 top-1 h-[11px] w-[11px] rounded-full border border-sandstone bg-salt md:-top-12 md:left-0" />
            <p data-copy className="display tabular text-[15px] italic text-accent">{String(i + 1).padStart(2, "0")}</p>
            <h3 data-copy className="display mt-3 text-[clamp(1.7rem,2.2vw,2.3rem)] leading-[1.05]">{s.title}</h3>
            <p data-copy className="mt-4 max-w-[32ch] text-[15px] leading-[1.6] text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
