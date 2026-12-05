"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import site from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** Párrafo grande que se ilumina palabra por palabra, con fotos pequeñas dentro del texto. */
export default function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const m = site.manifesto;
  const tokens = m.text.split(/\s+/);
  const plain = m.text.replace(/\s*\{\w+\}/g, "");

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const ws = el.querySelectorAll("[data-w]");
      gsap.fromTo(ws, { opacity: 0.16 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: el.querySelector("[data-text]"), start: "top 78%", end: "bottom 52%", scrub: true },
      });
      gsap.utils.toArray<HTMLElement>("[data-chip]").forEach((chip) => {
        gsap.fromTo(chip, { width: "0em", opacity: 0 }, {
          width: "1.6em", opacity: 1, duration: 1.3, ease: "expo.inOut",
          scrollTrigger: { trigger: chip, start: "top 82%", once: true },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} data-nav="light" className="px-gutter relative grid grid-cols-12 gap-x-6 py-[clamp(6rem,16vw,14rem)]">
      <div aria-hidden data-rays className="rays" />
      <p className="label relative col-span-12 mb-8 text-muted md:col-span-3 md:mb-0 md:pt-4">{m.label}</p>
      <p data-text className="display relative col-span-12 text-[clamp(2rem,4.35vw,4.6rem)] leading-[1.06] md:col-span-9">
        <span className="sr-only">{plain}</span>
        <span aria-hidden="true">
          {tokens.map((t, i) => {
            const key = t.match(/^\{(\w+)\}([.,;]?)$/);
            if (key) {
              const ph = m.inline[key[1] as keyof typeof m.inline];
              return (
                <span key={i}>
                  <span data-chip className="relative mx-[0.08em] inline-block h-[0.78em] w-[1.6em] overflow-hidden rounded-[0.12em] align-[-0.04em]">
                    <Image src={ph.src} alt="" fill sizes="120px" className="object-cover" />
                  </span>
                  {key[2]}{" "}
                </span>
              );
            }
            return <span key={i} data-w>{t} </span>;
          })}
        </span>
      </p>
    </section>
  );
}
