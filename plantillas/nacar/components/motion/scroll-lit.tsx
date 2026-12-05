"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * ScrollLit: un párrafo cuyas palabras se "encienden" una a una mientras
 * el lector avanza. Código propio. Sin JS o con movimiento reducido el
 * texto se ve completo.
 */
export default function ScrollLit({ text, className = "", dim = 0.16 }: { text: string; className?: string; dim?: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = ref.current!.querySelectorAll<HTMLElement>("[data-w]");
    const ctx = gsap.context(() => {
      gsap.fromTo(words, { opacity: dim }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 45%", scrub: 0.6 },
      });
    });
    return () => ctx.revert();
  }, [dim]);
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {/* aria-label no vale en un párrafo: el texto para lectores de pantalla va en un span sr-only. */}
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} data-w aria-hidden>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
