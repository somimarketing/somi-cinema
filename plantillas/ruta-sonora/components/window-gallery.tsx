"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { site } from "@/content/site.config";
import { maskLines } from "@/lib/rich";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** Ventana del coche: tira horizontal fijada, con capas a distinta velocidad. */
export default function WindowGallery() {
  const root = useRef<HTMLElement>(null);
  const w = site.window;

  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-line]", { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top 60%" } });
      if (prefersReducedMotion()) return;
      const far = el.querySelector<HTMLElement>("[data-far]")!;
      const near = el.querySelector<HTMLElement>("[data-near]")!;
      const win = el.querySelector<HTMLElement>("[data-window]")!;
      const dist = () => far.scrollWidth - win.clientWidth;
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist() * 1.2}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
      tl.to(far, { x: () => -dist(), ease: "none" }, 0)
        .to(near, { x: () => -dist() * 1.6, ease: "none" }, 0)
        .fromTo("[data-glare]", { xPercent: -30 }, { xPercent: 30, ease: "none" }, 0);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative bg-ink text-caliche overflow-hidden h-[100svh] flex flex-col" aria-label={w.eyebrow}>
      <div className="wrap pt-24 md:pt-28 pb-6 md:pb-8 grid md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-7">
          <div className="label text-caliche/70 mb-4">{w.eyebrow}</div>
          <h2 className="display text-[clamp(40px,5.4vw,92px)] leading-[0.92]">{maskLines(w.title)}</h2>
        </div>
        <p className="md:col-span-4 md:col-start-9 text-[17px] leading-[1.5] text-caliche/80 max-w-[40ch]">{w.text}</p>
      </div>
      {/* Marco de la ventana */}
      <div className="relative flex-1 mx-[var(--gutter)] mb-[var(--gutter)]">
        {/* Con movimiento reducido la tira no se fija ni se desplaza sola: se recorre de lado, como un carrusel. */}
        <div data-window className="absolute inset-0 overflow-hidden motion-reduce:overflow-x-auto bg-ink-soft" style={{ borderRadius: "28px 120px 18px 18px", boxShadow: "inset 0 0 0 10px #0d0b09, inset 0 0 60px rgba(0,0,0,0.6)" }}>
          <div data-far className="absolute inset-y-[10px] left-[10px] flex gap-[10px] w-max">
            {w.items.map((it, i) => (
              <div key={i} className="relative h-full w-[86vw] md:w-[46vw] shrink-0 overflow-hidden">
                <Image src={it.image.src} alt={it.image.alt} fill sizes="(min-width:768px) 46vw, 86vw" className="object-cover" />
              </div>
            ))}
          </div>
          {/* Capa cercana: postes y textos que pasan más rápido */}
          <div data-near className="absolute inset-0 flex w-max pointer-events-none">
            {w.items.map((it, i) => (
              <div key={i} className="relative h-full w-[86vw] md:w-[46vw] shrink-0">
                <span className="absolute top-0 bottom-0 left-[70%] w-[6px] bg-ink/70" aria-hidden />
                <span className="absolute left-6 bottom-6 flex gap-3 items-baseline text-[15px] md:text-[17px] text-caliche bg-ink/70 px-3 py-2">
                  <span className="label num text-caliche/70">{String(i + 1).padStart(2, "0")}</span>
                  {it.caption}
                </span>
              </div>
            ))}
          </div>
          <div data-glare className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.07) 45%, transparent 55%)" }} />
        </div>
      </div>
    </section>
  );
}
