"use client";
import { useRef } from "react";
import Image from "next/image";
import site from "@/content/site.config";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

/** Imagen recortada que se abre hasta ocupar toda la pantalla. */
export default function Interlude() {
  const root = useRef<HTMLElement>(null);
  const img = site.interlude.image;
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-clip]", { clipPath: "inset(0% 30% 0% 2%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true },
        });
        gsap.fromTo("[data-clip] img", { scale: 1.25 }, {
          scale: 1, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="relative z-10 h-[100svh]">
      <div data-clip className="absolute inset-0 overflow-hidden">
        <Image src={img.src} alt={img.alt} fill sizes="100vw" className="object-cover" />
      </div>
    </section>
  );
}
