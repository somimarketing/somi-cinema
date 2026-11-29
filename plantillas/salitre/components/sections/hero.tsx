"use client";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site.config";
import LocalClock from "@/components/motion/local-clock";

/**
 * Portada. Intro: una línea de horizonte se dibuja en la noche, se abre
 * como un párpado y deja ver el cielo; el titular sube palabra por palabra.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { hero, contact } = site;
  const words = [...hero.lines.map((l) => ({ l, em: false })), { l: hero.linesEmphasis, em: true }];

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      if (!reduced) {
        const tl = gsap.timeline({ defaults: { ease: "expo.inOut" } });
        gsap.set(q(".hero-word"), { yPercent: 118 });
        gsap.set(q(".hero-fade"), { opacity: 0, y: 16 });
        tl.fromTo(q(".horizon"), { scaleX: 0 }, { scaleX: 1, duration: 1.05, ease: "expo.out" })
          .to(q(".lid-top"), { yPercent: -101, duration: 1.4 }, ">-0.1")
          .to(q(".lid-bottom"), { yPercent: 101, duration: 1.4 }, "<")
          .to(q(".horizon"), { opacity: 0, duration: 0.4 }, "<")
          .fromTo(q(".hero-media"), { scale: 1.32 }, { scale: 1.06, duration: 2.6, ease: "expo.out" }, "<")
          .to(q(".hero-word"), { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.07 }, "-=1.9")
          .to(q(".hero-fade"), { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=1.0")
          .set(q(".lid"), { display: "none" });

        gsap.to(q(".hero-media"), {
          yPercent: 14,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(q(".hero-copy"), {
          yPercent: -18,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      } else {
        gsap.set(q(".lid"), { display: "none" });
      }
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-night text-salt">
      <div className="hero-media absolute inset-0 will-change-transform">
        <Image src={hero.image.src} alt={hero.image.alt} fill priority sizes="100vw" className="object-cover object-[50%_60%]" />
      </div>
      {/* Graduación: noche arriba y abajo para leer el texto */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,20,18,0.55)_0%,rgba(14,20,18,0)_28%,rgba(14,20,18,0.15)_55%,rgba(14,20,18,0.86)_88%,var(--night)_100%)]" />

      {/* Párpados de la intro */}
      <div className="lid lid-top absolute inset-x-0 top-0 z-20 h-1/2 bg-night" aria-hidden="true" />
      <div className="lid lid-bottom absolute inset-x-0 bottom-0 z-20 h-1/2 bg-night" aria-hidden="true" />
      <div className="lid horizon absolute inset-x-0 top-1/2 z-30 h-px origin-center bg-ember" aria-hidden="true" />

      <div className="hero-copy wrap relative z-10 flex h-full flex-col justify-end pb-8 md:pb-10">
        <div className="grid grid-cols-12 items-end gap-x-6 gap-y-10">
          <h1 className="display col-span-12 text-[clamp(50px,10vw,168px)] leading-[0.88] tracking-[-0.045em] md:col-span-9" aria-label={words.map((w) => w.l).join(" ")}>
            {words.map((w, i) => (
              <span key={i} aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
                <span className={`hero-word block ${w.em ? "italic text-salt/90" : ""} ${i === 1 ? "md:pl-[0.9em]" : ""}`}>{w.l}</span>
              </span>
            ))}
          </h1>
          <div className="col-span-12 flex flex-col gap-6 md:col-span-3 md:pb-4">
            <p className="hero-fade max-w-[30ch] text-[15px] leading-relaxed text-salt/80">{hero.text}</p>
            <a href={hero.cta.href} className="hero-fade group inline-flex w-fit items-center gap-4 text-[15px]">
              <span className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-full border border-salt/40 transition-colors duration-500 group-hover:border-ember group-hover:bg-ember">
                <span aria-hidden="true" className="absolute inset-0 grid place-items-center transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:translate-x-[140%]">→</span>
                <span aria-hidden="true" className="absolute inset-0 grid -translate-x-[140%] place-items-center transition-transform duration-500 [transition-timing-function:var(--ease-out)] group-hover:translate-x-0">→</span>
              </span>
              <span className="link-draw">{hero.cta.label}</span>
            </a>
          </div>
        </div>
        <div className="hero-fade mt-10 flex items-center justify-between border-t border-salt/20 pt-4 text-[12px] text-salt/70">
          <span className="label">{hero.openNote}</span>
          <span className="label hidden sm:inline">Hora local <LocalClock timeZone={contact.timeZone} /></span>
          <span className="label">{site.place.caption}</span>
        </div>
      </div>
    </section>
  );
}
