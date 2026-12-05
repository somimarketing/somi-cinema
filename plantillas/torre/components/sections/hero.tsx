"use client";
import { useRef } from "react";
import site from "@/content/site.config";
import { helixAttr } from "@/lib/helix-pose";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { hero, brand } = site;
  const letters = brand.wordmark;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Entrada: letras se abren desde el centro, título sube.
        const ls = gsap.utils.toArray<HTMLElement>("[data-letter]");
        const center = () => window.innerWidth / 2;
        const offset = (l: HTMLElement) => {
          const r = l.getBoundingClientRect();
          return center() - (r.left + r.width / 2);
        };
        gsap.set(el, { autoAlpha: 1 });
        const intro = gsap.timeline({ delay: 0.15 });
        intro
          .from(ls, { x: (i, l) => offset(l) * 0.55, opacity: 0, filter: "blur(16px)", duration: 1.6, ease: "expo.out", stagger: 0.05 })
          .from("[data-hero-title] > span", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.35)
          .from("[data-hero-fade]", { opacity: 0, duration: 1, stagger: 0.1 }, 0.8);

        // Scroll: letras convergen y se encogen mientras la siguiente sección sube.
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top top", end: "+=100%", scrub: true, invalidateOnRefresh: true },
        });
        ls.forEach((l) => {
          tl.to(l, { x: () => offset(l) * 0.78, y: () => -window.innerHeight * 0.3, scale: 0.32, ease: "power1.in" }, 0);
        });
        tl.to("[data-hero-title]", { y: () => -window.innerHeight * 0.12, opacity: 0, ease: "none" }, 0)
          .to("[data-hero-fade]", { opacity: 0, ease: "none", duration: 0.4 }, 0);
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="inicio"
      data-pin-over
      className="relative h-[100svh] overflow-hidden"
      {...helixAttr({ x: -1.6, y: 0.2, s: 1.18, rx: 0.42, rz: -0.32 })}
    >
      <h1 className="sr-only">{brand.name}</h1>
      <p
        data-hero-title
        className="display absolute left-[var(--gutter)] top-[calc(var(--nav-h)+14px)] text-left text-[clamp(26px,2vw,40px)] leading-[1] tracking-[-0.005em] md:left-1/2 md:top-[var(--gutter)] md:-translate-x-1/2 md:text-center"
      >
        {hero.title.map((t) => (
          <span key={t} className="block overflow-hidden pb-[0.06em]">
            <span className="block">{t}</span>
          </span>
        ))}
      </p>

      <span data-hero-fade aria-hidden className="absolute left-1/2 top-[23%] size-[3px] -translate-x-1/2 rounded-full bg-ink/40" />

      <div aria-hidden className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-between px-[calc(var(--gutter)*0.6)]">
        {letters.map((l, i) => (
          <span key={i} data-letter className="wordmark-letter block origin-center will-change-transform">
            {l}
          </span>
        ))}
      </div>

      <p data-hero-fade className="label absolute left-[71%] top-1/2 hidden -translate-y-1/2 text-center text-muted md:block">
        {hero.sideNote.map((t) => (
          <span key={t} className="block">{t}</span>
        ))}
      </p>
      <p data-hero-fade className="label absolute inset-x-0 bottom-[22%] text-center text-muted md:hidden">
        {hero.sideNote.join(" · ")}
      </p>

      <a
        data-hero-fade
        href="#proyecto"
        aria-label={hero.scrollLabel}
        className="absolute bottom-[var(--gutter)] right-[var(--gutter)] grid size-[22px] place-items-center rounded-full border border-ink/25"
      >
        <svg viewBox="0 0 10 10" className="size-[8px]" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
          <path d="M5 1v8M1.8 5.8 5 9l3.2-3.2" />
        </svg>
      </a>
    </section>
  );
}
