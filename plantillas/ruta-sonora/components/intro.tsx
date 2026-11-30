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
        {site.intro.text.split(" ").map((w, i) => (
          <span key={i} data-w className="inline-block mr-[0.24em]">{w}</span>
        ))}
      </p>
    </section>
  );
}
