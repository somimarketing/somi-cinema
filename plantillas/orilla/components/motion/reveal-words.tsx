"use client";
import { useEffect, useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Palabras (índices) que van en itálica. */
  italic?: number[];
  delay?: number;
  /** "scroll" entra al aparecer; "load" entra al cargar (portada). */
  trigger?: "scroll" | "load";
  stagger?: number;
};

/**
 * Titular que sube palabra por palabra desde una máscara.
 * Lectores de pantalla leen el texto completo; las palabras divididas van ocultas para ellos.
 * Sin JS se ve el texto completo.
 */
export default function RevealWords({ text, as: Tag = "h2", className = "", italic = [], delay = 0, trigger = "scroll", stagger = 0.055 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const inner = el.querySelectorAll<HTMLElement>(".w-mask > span");
    const ctx = gsap.context(() => {
      gsap.set(inner, { yPercent: 110 });
      const anim = () =>
        gsap.to(inner, { yPercent: 0, duration: 1.15, ease: "expo.out", stagger, delay });
      if (trigger === "load") anim();
      else ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: anim });
    }, el);
    return () => ctx.revert();
  }, [delay, trigger, stagger]);

  const list = text.split(" ");
  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {list.map((w, i) => (
          <span key={i}>
            <span className="w-mask">
              <span>{italic.includes(i) ? <em>{w}</em> : w}</span>
            </span>
            {i < list.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
