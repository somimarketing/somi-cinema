"use client";
import Image from "next/image";
import { Fragment, useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { SiteImage } from "@/content/site.config";

/**
 * Párrafo que se entinta palabra por palabra al hacer scroll.
 * Los marcadores {img:n} insertan una foto pequeña dentro del renglón.
 */
export default function ScrollInk({ text, images, className = "" }: { text: string; images: SiteImage[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const plain = text.replace(/\{img:\d+\}/g, "").replace(/\s+/g, " ").trim();
  const tokens = text.split(/\s+/).filter(Boolean);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll(".ink-word");
      const pics = el.querySelectorAll(".ink-pic");
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 45%", scrub: 0.6 } });
      tl.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: "none", duration: 0.3 }, 0);
      pics.forEach((p) => {
        const idx = Array.from(el.querySelectorAll(".ink-word, .ink-pic")).indexOf(p);
        tl.fromTo(p, { width: 0, opacity: 0 }, { width: "1.9em", opacity: 1, ease: "power2.out", duration: 0.5 }, idx * 0.05);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className={className}>
      {/* Texto completo para lectores de pantalla: aria-label no está permitido en un <p>. */}
      <span className="sr-only">{plain}</span>
      {tokens.map((t, i) => {
        const m = t.match(/^\{img:(\d+)\}$/);
        if (m) {
          const img = images[Number(m[1])];
          if (!img) return null;
          return (
            <Fragment key={i}>
              <span aria-hidden="true" className="ink-pic relative inline-block h-[0.82em] w-[1.9em] overflow-hidden rounded-[0.12em] align-[-0.06em]">
                <Image src={img.src} alt="" fill sizes="160px" className="object-cover" />
              </span>{" "}
            </Fragment>
          );
        }
        return (
          <Fragment key={i}>
            <span aria-hidden="true" className="ink-word">{t}</span>{" "}
          </Fragment>
        );
      })}
    </p>
  );
}
