"use client";
import { useRef } from "react";
import Image from "next/image";
import site from "@/content/site.config";
import { Media } from "@/components/media";
import { helixAttr } from "@/lib/helix-pose";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

/** Plaza a sangre con titular encima + galería curva en perspectiva sobre la hélice. */
export default function People() {
  const root = useRef<HTMLElement>(null);
  const p = site.people;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-gallery]", start: "top bottom", end: "bottom 35%", scrub: true } });
        tl.fromTo("[data-g='0']", { rotateY: 58, xPercent: 18 }, { rotateY: 24, xPercent: 0, ease: "none" }, 0)
          .fromTo("[data-g='2']", { rotateY: -58, xPercent: -18 }, { rotateY: -24, xPercent: 0, ease: "none" }, 0)
          .fromTo("[data-g='1']", { scale: 0.82 }, { scale: 1, ease: "none" }, 0);
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id={p.id} className="relative">
      <div className="relative z-10 h-[100svh] text-paper">
        <Media photo={p.image} className="h-full" parallax={0.1} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
        <h2 className="display split-xl absolute inset-x-[var(--gutter)] bottom-[var(--gutter)] flex flex-col md:flex-row md:justify-between">
          <span data-split-in="left" className="block">{p.headline[0]}</span>
          <span data-split-in="right" className="block self-end">{p.headline[1]}</span>
        </h2>
      </div>

      <div className="relative pb-[16vh] pt-[22vh]" {...helixAttr({ x: -2.6, y: -0.6, s: 0.95, rx: 1.05, rz: 0.7 })}>
        <p data-blur-in className="lead mx-auto max-w-[32ch] px-[var(--gutter)] text-center">{p.text}</p>
        <div data-gallery className="mt-[14vh] flex flex-col items-center gap-[var(--gutter)] px-[var(--gutter)] [perspective:1400px] md:flex-row md:justify-center md:gap-[5vw]">
          {p.gallery.map((img, i) => (
            <div
              key={img.src}
              data-g={i}
              className={`relative w-full overflow-hidden [transform-style:preserve-3d] ${
                i === 1 ? "aspect-[16/10] md:w-[44vw]" : "aspect-[4/5] md:aspect-[3/4] md:w-[17vw]"
              } ${i === 0 ? "md:origin-right" : i === 2 ? "md:origin-left" : ""}`}
            >
              <Image src={img.src} alt={img.alt} fill sizes={i === 1 ? "(min-width: 768px) 44vw, 100vw" : "(min-width: 768px) 17vw, 100vw"} className="object-cover" />
            </div>
          ))}
        </div>
        <p className="label mt-10 text-center text-muted">{p.note}</p>
      </div>
    </section>
  );
}
