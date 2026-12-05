"use client";
import { createElement, useLayoutEffect, useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  /** Texto. Usa *palabra* para itálica y \n para salto de línea. */
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  /** "view" anima al entrar en pantalla; "load" al montar; "manual" espera el evento split-rise:play */
  trigger?: "view" | "load" | "manual";
  id?: string;
};

/**
 * Titular que sube palabra por palabra desde una máscara.
 * El nombre accesible queda completo en aria-label; las palabras partidas son decorativas.
 */
export default function SplitRise({ text, as = "h2", className, delay = 0, stagger = 0.06, trigger = "view", id }: Props) {
  const ref = useRef<HTMLElement>(null);
  const plain = text.replace(/\*/g, "").replace(/\n/g, " ");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll<HTMLElement>(".word");
    const ctx = gsap.context(() => {
      gsap.set(words, { yPercent: 115, rotate: 3 });
      const play = () =>
        gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.25, ease: "expo.out", stagger, delay });
      if (trigger === "load") play();
      else if (trigger === "view") ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: play });
      else {
        const onPlay = () => play();
        el.addEventListener("split-rise:play", onPlay, { once: true });
      }
    }, el);
    return () => ctx.revert();
  }, [delay, stagger, trigger]);

  const lines = text.split("\n");
  return createElement(
    as,
    { ref, className, "aria-label": plain, id },
    lines.map((line, li) => (
      <span key={li} aria-hidden="true" className="block">
        {line.split(" ").filter(Boolean).map((w, wi) => {
          const italic = w.startsWith("*") || w.endsWith("*");
          const clean = w.replace(/\*/g, "");
          return (
            <span key={wi} className="word-mask">
              <span className={`word ${italic ? "italic" : ""}`}>{clean}</span>
              {"\u00A0"}
            </span>
          );
        })}
      </span>
    )),
  );
}
