"use client";
import { useRef } from "react";
import Image from "next/image";
import site from "@/content/site.config";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

/** Texto a la izquierda; a la derecha las imágenes suben una sobre otra (escena fija). */
export default function Format() {
  const root = useRef<HTMLElement>(null);
  const f = site.format;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-stack]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: "[data-stage]", start: "top top", end: () => `+=${frames.length * 70}%`, scrub: true, pin: true },
        });
        frames.forEach((fr, i) => {
          const img = fr.querySelector("img");
          tl.fromTo(fr, { yPercent: 100 }, { yPercent: 0, ease: "none", duration: 1 }, i);
          if (img) tl.fromTo(img, { yPercent: -30, scale: 1.15 }, { yPercent: 0, scale: 1, ease: "none", duration: 1 }, i);
        });
        tl.fromTo("[data-format-lead]", { y: 60 }, { y: -40, ease: "none", duration: frames.length }, 0);
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id={f.id} className="relative z-10 bg-paper">
      <div data-stage className="relative grid min-h-[100svh] grid-cols-1 gap-[var(--gutter)] px-[var(--gutter)] pb-[var(--gutter)] pt-[calc(var(--nav-h)+8vh)] md:grid-cols-12 md:pt-[22vh]">
        <div className="flex flex-col justify-between md:col-span-5">
          <p data-format-lead className="lead max-w-[30ch]">{f.lead}</p>
          <p className="label mt-8 text-muted">
            {f.label.map((t) => (
              <span key={t} className="block">{t}</span>
            ))}
          </p>
        </div>
        <div className="relative flex flex-col gap-[var(--gutter)] md:col-span-7 md:col-start-6 md:-mt-[6vh] md:block md:h-[calc(100svh-16vh-var(--gutter))] md:overflow-hidden">
          {f.images.map((img, i) => (
            <div key={img.src} data-stack className="relative h-[56svh] overflow-hidden md:absolute md:inset-0 md:h-auto" style={{ zIndex: i + 1 }}>
              <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-fog px-[var(--gutter)] pb-[14vh] pt-6">
        <h2 className="display split-xl flex flex-col gap-x-6 md:flex-row md:justify-between">
          {f.headline.map((w, i) => (
            <span key={w} data-split-in={i === 0 ? "left" : i === f.headline.length - 1 ? "right" : "center"} className={`block ${i === f.headline.length - 1 ? "self-end md:self-auto" : ""}`}>
              {w}
            </span>
          ))}
        </h2>
      </div>
    </section>
  );
}
