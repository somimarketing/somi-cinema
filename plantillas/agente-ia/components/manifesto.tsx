"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import site from "@/content/site.config";

/** Texto que se enciende palabra por palabra al ritmo del scroll. */
export default function Manifesto() {
  const m = site.manifesto;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-lw]", { opacity: 0.14 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 45%", scrub: 0.6 },
      });
    }, el);
    return () => ctx.revert();
  }, []);
  const ws = m.text.split(/\s+/);
  return (
    <section aria-label={m.label} className="relative py-28 md:py-44">
      <div className="wrap grid gap-8 lg:grid-cols-12">
        <p className="label lg:col-span-3 lg:pt-4">{m.label}</p>
        <div ref={ref} className="lg:col-span-9">
          <p className="sr-only">{m.text}</p>
          <p aria-hidden className="font-display text-[clamp(30px,3.9vw,62px)] font-medium leading-[1.06] tracking-[-0.038em] text-bone">
            {ws.map((w, i) => (
              <span key={i} data-lw className="inline">{w}{i < ws.length - 1 ? " " : ""}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
