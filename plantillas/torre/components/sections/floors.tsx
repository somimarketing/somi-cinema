"use client";
import { useRef } from "react";
import Image from "next/image";
import site from "@/content/site.config";
import { SquareArrow } from "@/components/nav";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

/** Imagen del nivel a la izquierda; panel gris con número gigante que rueda de un nivel al siguiente. */
export default function Floors() {
  const root = useRef<HTMLElement>(null);
  const f = site.floors;
  const n = f.items.length;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-floor-img]");
        const texts = gsap.utils.toArray<HTMLElement>("[data-floor-text]");
        const bars = gsap.utils.toArray<HTMLElement>("[data-floor-bar]");
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 24 });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top top", end: () => `+=${(n - 1) * 100 + 40}%`, scrub: 0.5, pin: true },
        });
        tl.to(bars[0], { scaleX: 1, ease: "none", duration: 1 }, 0);
        for (let i = 1; i < n; i++) {
          const at = i;
          tl.fromTo(frames[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 0.8 }, at)
            .fromTo(frames[i].querySelector("img"), { scale: 1.2 }, { scale: 1, ease: "power2.out", duration: 1 }, at)
            .to("[data-floor-roll]", { yPercent: (-100 / n) * i, ease: "power3.inOut", duration: 0.8 }, at)
            .to(texts[i - 1], { autoAlpha: 0, y: -24, duration: 0.3 }, at)
            .to(texts[i], { autoAlpha: 1, y: 0, duration: 0.4 }, at + 0.35)
            .to(bars[i], { scaleX: 1, ease: "none", duration: 1 }, at);
        }
        tl.to({}, { duration: 0.4 });
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, [n]);

  return (
    <section ref={root} id={f.id} className="relative z-20 bg-paper">
      {/* Escritorio */}
      <div className="hidden h-[100svh] grid-cols-12 motion-reduce:!hidden gap-[var(--gutter)] p-[var(--gutter)] pt-[calc(var(--nav-h)+var(--gutter))] md:grid">
        <div className="relative col-span-8 overflow-hidden">
          {f.items.map((it, i) => (
            <div key={it.number} data-floor-img className="absolute inset-0 overflow-hidden" style={{ zIndex: i, clipPath: i === 0 ? undefined : "inset(100% 0% 0% 0%)" }}>
              <Image src={it.image.src} alt={it.image.alt} fill sizes="66vw" className="object-cover" />
            </div>
          ))}
        </div>
        <div className="relative col-span-4 flex flex-col bg-fog p-[var(--gutter)]">
          <div className="flex gap-1" aria-hidden>
            {f.items.map((it) => (
              <span key={it.number} className="relative h-[2px] flex-1 overflow-hidden bg-ink/10">
                <span data-floor-bar className="absolute inset-0 origin-left scale-x-0 bg-ink" />
              </span>
            ))}
          </div>
          <p className="label mt-3 text-muted">{f.label}</p>
          <div className="relative mt-1 h-[clamp(90px,10.5vw,220px)] overflow-hidden">
            <div data-floor-roll className="absolute inset-x-0 top-0">
              {f.items.map((it) => (
                <p key={it.number} className="display h-[clamp(90px,10.5vw,220px)] text-[clamp(90px,10.5vw,220px)] font-normal leading-[1]">{it.number}</p>
              ))}
            </div>
          </div>
          <div className="relative mt-auto h-32">
            {f.items.map((it) => (
              <p key={it.number} data-floor-text className="body-s absolute inset-x-0 top-0 max-w-[44ch] text-ink/75">{it.text}</p>
            ))}
          </div>
          <a href={f.cta.href} className="label mt-[12vh] flex items-center justify-between rounded-[2px] bg-white/70 px-3 py-3 transition-colors hover:bg-ink hover:text-paper">
            {f.cta.label}
            <SquareArrow />
          </a>
        </div>
      </div>

      {/* Móvil */}
      <div className="flex flex-col gap-[var(--gutter)] p-[var(--gutter)] pt-20 md:hidden md:motion-reduce:grid md:motion-reduce:grid-cols-3">
        {f.items.map((it) => (
          <article key={it.number} className="bg-fog">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={it.image.src} alt={it.image.alt} fill sizes="100vw" className="object-cover" />
            </div>
            <div className="flex items-start gap-4 p-[var(--gutter)]">
              <p className="display text-[64px] leading-[0.85]">{it.number}</p>
              <div>
                <p className="label text-muted">{f.label} {it.number}</p>
                <p className="body-s mt-2 text-ink/75">{it.text}</p>
              </div>
            </div>
          </article>
        ))}
        <a href={f.cta.href} className="label flex items-center justify-between rounded-[2px] bg-ink px-3 py-3 text-paper md:col-span-3">
          {f.cta.label}
          <SquareArrow />
        </a>
      </div>
    </section>
  );
}
