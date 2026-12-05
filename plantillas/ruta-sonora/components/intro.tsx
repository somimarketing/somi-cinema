"use client";
import { useEffect, useRef } from "react";
import { site } from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** Texto que se enciende palabra por palabra con el scroll. */
export default function Intro() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-w]", { opacity: 0.14 }, {
        opacity: 1, ease: "none", stagger: 0.05,
        scrollTrigger: { trigger: "[data-text]", start: "top 78%", end: "bottom 45%", scrub: true },
      });
      gsap.fromTo("[data-rule]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative bg-caliche text-ink wrap pt-[22vh] pb-[18vh]">
      <div data-rule className="absolute left-1/2 top-0 h-[16vh] w-px bg-ocotillo origin-top" aria-hidden />
      <p data-text className="display text-[clamp(30px,4.6vw,76px)] leading-[1.02] tracking-[-0.035em] max-w-[22ch] mx-auto text-center">
        {/* La frase completa para lectores de pantalla; las palabras animadas van ocultas para ellos. Cada palabra
            guarda su espacio al final (no se ve ni mueve nada) para que el HTML diga "Sonora se entiende", no "Sonoraseentiende". */}
        <span className="sr-only">{site.intro.text}</span>
        {site.intro.text.split(" ").map((w, i, arr) => (
          <span key={i} data-w aria-hidden="true" className="inline-block mr-[0.24em]">{i < arr.length - 1 ? `${w} ` : w}</span>
        ))}
      </p>
    </section>
  );
}
