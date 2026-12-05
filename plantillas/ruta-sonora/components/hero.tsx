"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { site } from "@/content/site.config";
import { maskLines, ready } from "@/lib/rich";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const h = site.hero;

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll("[data-line]");
      gsap.set(lines, { yPercent: 110 });
      gsap.set("[data-fade]", { opacity: 0, y: 16 });
      gsap.set("[data-photo]", { scale: 1.18 });
      const off = ready(() => {
        const tl = gsap.timeline();
        tl.to("[data-photo]", { scale: 1.06, duration: 2.4, ease: "expo.out" }, 0)
          .to(lines, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.09 }, 0.15)
          .to("[data-fade]", { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.08 }, 0.6);
      });
      if (!prefersReducedMotion()) {
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } })
          .to("[data-photo-wrap]", { yPercent: 18, ease: "none" }, 0)
          .to("[data-title]", { yPercent: -28, opacity: 0.0, ease: "none" }, 0)
          .to("[data-veil]", { opacity: 0.75, ease: "none" }, 0);
      }
      return off;
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="top" ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-ink text-caliche">
      <div data-photo-wrap className="absolute inset-0">
        <div data-photo className="absolute inset-0">
          <Image src={h.image.src} alt={h.image.alt} fill priority sizes="100vw" className="object-cover" />
        </div>
      </div>
      {/* Scrim inferior para el título y franja oscura detrás de la navegación */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(20,16,12,0.65), transparent 45%)" }} />
      {/* Sombra detrás del título: "Ruta Sonora" queda en 3:1 o más sobre las zonas claras de la foto (antes 2.2:1). */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(20,16,12,0.34) 0%, rgba(20,16,12,0.34) 76%, rgba(20,16,12,0) 100%)" }} />
      <div className="absolute inset-x-0 top-0 h-[104px]" style={{ background: "linear-gradient(to bottom, rgba(20,16,12,0.45) 0%, rgba(20,16,12,0.45) 72%, rgba(20,16,12,0) 100%)" }} />
      <div data-veil className="absolute inset-0 bg-ink opacity-0" />

      <div data-title className="relative h-full wrap flex flex-col justify-end pb-[11vh] md:pb-[9vh]">
        <div className="label text-caliche bg-ink/85 px-2.5 py-1.5 self-start mb-6" data-fade>{h.eyebrow}</div>
        <h1 className="display text-[clamp(84px,19.5vw,330px)] leading-[0.8] tracking-[-0.055em]">
          {maskLines(h.title)}
        </h1>
        <div className="mt-8 md:mt-10 grid md:grid-cols-12 gap-6 items-end">
          <p data-fade className="md:col-span-5 text-[17px] md:text-[19px] leading-[1.5] text-caliche legible max-w-[44ch]">{h.lede}</p>
          <div data-fade className="md:col-start-10 md:col-span-3 flex md:justify-end">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("mapa");
                if (!el) return;
                if (window.__lenis) window.__lenis.scrollTo(el, { duration: 2 });
                else el.scrollIntoView({ behavior: "smooth" });
              }}
              className="group flex items-center gap-4 text-caliche"
              aria-label={`${h.scroll}: ir al mapa de la ruta`}
            >
              <span className="label">{h.scroll}</span>
              {/* Carretera punteada que se dibuja hacia abajo */}
              <span className="relative block h-16 w-6 overflow-hidden">
                <svg viewBox="0 0 24 64" className="absolute inset-0 w-full h-full" aria-hidden>
                  <line x1="12" y1="0" x2="12" y2="64" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                  <line className="road-dash" x1="12" y1="0" x2="12" y2="64" stroke="var(--ocotillo)" strokeWidth="2.5" strokeDasharray="8 4" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
      {/* Nota de foto: la del hero no es de Sonora (ver hero.photoNote en content/site.config.ts). */}
      {h.photoNote && (
        <p className="absolute right-[var(--gutter)] bottom-3 md:bottom-4 text-[11px] leading-none text-caliche/90 legible pointer-events-none">{h.photoNote}</p>
      )}
    </section>
  );
}
