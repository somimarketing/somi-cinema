"use client";
import { useRef } from "react";
import site from "@/content/site.config";
import { helixAttr } from "@/lib/helix-pose";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

/** Escena fija sobre blanco: la hélice gira al centro y los textos de cada torre se relevan. */
export default function Towers() {
  const root = useRef<HTMLElement>(null);
  const t = site.towers;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-tower]");
        const bars = gsap.utils.toArray<HTMLElement>("[data-tower-bar]");
        gsap.set(items.slice(1), { autoAlpha: 0, y: 30 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
        tl.from("[data-tower-intro]", { autoAlpha: 0, y: 30, filter: "blur(8px)", duration: 0.6 });
        items.forEach((it, i) => {
          tl.to(bars[i], { scaleX: 1, ease: "none", duration: 1 }, i + 0.4);
          if (i === 0) return;
          tl.to(items[i - 1], { autoAlpha: 0, y: -30, duration: 0.3 }, i + 0.2)
            .to(it, { autoAlpha: 1, y: 0, duration: 0.3 }, i + 0.4);
        });
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id={t.id} className="relative md:h-[320vh] md:motion-reduce:h-auto" {...helixAttr({ x: -1.5, y: 0, s: 1.05, rx: 0.18, rz: 0.08 })}>
      <div className="flex min-h-[100svh] flex-col justify-center gap-10 px-[var(--gutter)] py-28 md:sticky md:top-0 md:h-[100svh] md:py-0">
        <div className="grid grid-cols-12 gap-[var(--gutter)]">
          <p data-tower-intro className="body-s col-span-12 max-w-[46ch] bg-paper/80 p-3 text-ink/75 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none md:col-span-3 md:col-start-8 md:mt-[6vh]">
            {t.intro}
          </p>
        </div>
        <div className="grid grid-cols-12 gap-[var(--gutter)]">
          <div className="relative col-span-12 grid gap-8 md:col-span-3 md:col-start-8 md:block md:h-28 md:motion-reduce:grid md:motion-reduce:h-auto">
            {t.items.map((it, i) => (
              <div key={it.name} data-tower className="bg-paper/80 p-3 backdrop-blur-sm md:absolute md:inset-0 md:motion-reduce:static md:bg-transparent md:p-0 md:backdrop-blur-none">
                <p className="label mb-2 flex items-center gap-2">
                  <span className="text-muted">{String(i + 1).padStart(2, "0")}</span>
                  {it.name}
                </p>
                <p className="body-s max-w-[34ch] text-ink/75">{it.text}</p>
              </div>
            ))}
          </div>
          <div className="col-span-12 hidden gap-1 md:col-span-2 md:col-start-11 md:flex md:items-start" aria-hidden>
            {t.items.map((it) => (
              <span key={it.name} className="relative h-px flex-1 overflow-hidden bg-ink/15">
                <span data-tower-bar className="absolute inset-0 origin-left scale-x-0 bg-ink" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
