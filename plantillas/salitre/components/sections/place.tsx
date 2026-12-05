"use client";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site.config";
import ParallaxImage from "@/components/motion/parallax-image";
import Reveal from "@/components/motion/reveal";

/**
 * El lugar: la foto del paisaje crece desde una ventana pequeña hasta
 * ocupar toda la pantalla mientras el título se abre hacia los lados.
 */
export default function Place() {
  const { place } = site;
  const stage = useRef<HTMLDivElement>(null);
  const [first, ...rest] = place.title.replace(/\*/g, "").split(" ");
  const titleA = [first, ...rest.slice(0, -1)].join(" ");
  const titleB = rest[rest.length - 1] ?? "";

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const isMobile = window.innerWidth < 768;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "+=140%", pin: true, scrub: 0.8 },
      });
      tl.fromTo(q(".place-frame"), { clipPath: isMobile ? "inset(26% 14% 26% 14%)" : "inset(24% 33% 24% 33%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut" }, 0)
        .fromTo(q(".place-img"), { scale: 1.35 }, { scale: 1, ease: "power2.inOut" }, 0)
        .fromTo(q(".place-a"), { xPercent: 0, yPercent: 0 }, isMobile ? { yPercent: -60, ease: "power2.inOut" } : { xPercent: -38, ease: "power2.inOut" }, 0)
        .fromTo(q(".place-b"), { xPercent: 0, yPercent: 0 }, isMobile ? { yPercent: 60, ease: "power2.inOut" } : { xPercent: 38, ease: "power2.inOut" }, 0)
        .fromTo(q(".place-shade"), { opacity: 0 }, { opacity: 1, ease: "none" }, 0.4)
        .fromTo(q(".place-caption"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: "power2.out", duration: 0.3 }, 0.7);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="lugar" className="relative bg-night text-salt" aria-labelledby="lugar-title">
      <div ref={stage} className="relative h-[100svh] overflow-hidden">
        <div className="place-frame absolute inset-0" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
          <div className="place-img absolute inset-0">
            <Image src={place.hero.src} alt={place.hero.alt} fill sizes="100vw" className="object-cover" />
          </div>
          <div className="place-shade absolute inset-0 bg-[linear-gradient(180deg,rgba(14,20,18,0.25),rgba(14,20,18,0.05)_40%,rgba(14,20,18,0.7))]" />
        </div>
        {/* Sal con halo oscuro: la etiqueta queda sobre el cielo de la foto y en verde marea no se leía (contraste). */}
        <p className="label absolute left-[var(--gutter)] top-28 text-salt [text-shadow:0_0_1px_#0E1412,0_0_2px_#0E1412,0_0_3px_#0E1412,0_0_8px_rgba(14,20,18,0.8)]">{place.label}</p>
        <h2 id="lugar-title" className="display pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center justify-center whitespace-nowrap text-[17vw] leading-[0.92] tracking-[-0.05em] md:flex-row md:gap-[0.22em] md:text-[clamp(56px,11vw,190px)] md:leading-none" aria-label={place.title.replace(/\*/g, "")}>
          <span aria-hidden="true" className="place-a inline-block">{titleA}</span>
          <span aria-hidden="true" className="place-b inline-block italic">{titleB}</span>
        </h2>
        <div className="place-caption wrap absolute inset-x-0 bottom-8 flex items-end justify-between gap-6 text-[13px] text-salt/80">
          <span className="label">{place.caption}</span>
          {/* Con enlace a mapas lo abre; sin él baja a la dirección, en Reservar. */}
          {site.contact.mapsUrl ? (
            <a href={site.contact.mapsUrl} target="_blank" rel="noreferrer" className="link-draw">Cómo llegar ↗</a>
          ) : (
            <a href="#direccion" className="link-draw">Cómo llegar ↓</a>
          )}
        </div>
      </div>

      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14 py-[clamp(96px,14vh,180px)]">
        <Reveal className="col-span-12 md:col-span-5 md:col-start-2">
          <p className="display text-[clamp(28px,2.8vw,44px)] font-normal leading-[1.1] tracking-[-0.025em]">{place.text}</p>
        </Reveal>
        <Reveal className="col-span-12 md:col-span-4 md:col-start-8" stagger={0.06}>
          {place.facts.map((f) => (
            <div key={f.label} className="flex items-baseline justify-between border-b border-salt/15 py-4 text-[14px]">
              <span className="text-tide">{f.label}</span>
              <span>{f.value}</span>
            </div>
          ))}
        </Reveal>

        <div className="col-span-12 mt-6 grid grid-cols-12 gap-x-4 gap-y-6 md:gap-x-6">
          <ParallaxImage image={place.gallery[0]} amount={18} curtain sizes="(min-width:768px) 33vw, 60vw" className="col-span-7 aspect-[3/4] md:col-span-4" />
          <ParallaxImage image={place.gallery[1]} amount={24} curtain sizes="(min-width:768px) 33vw, 45vw" className="col-span-5 mt-[30%] aspect-[9/16] md:col-span-3 md:col-start-6 md:mt-[22%]" />
          <ParallaxImage image={place.gallery[2]} amount={14} curtain sizes="(min-width:768px) 30vw, 70vw" className="col-span-8 col-start-3 aspect-[4/5] md:col-span-3 md:col-start-10 md:-mt-[4%]" />
        </div>
      </div>
    </section>
  );
}
