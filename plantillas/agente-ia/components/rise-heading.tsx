"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { plain, words } from "@/lib/rich";

/**
 * Encabezado que sube palabra por palabra desde una máscara.
 * El texto completo queda accesible (sr-only); las palabras partidas son decorativas.
 * `immediate` lo dispara al montar (hero); si no, al entrar en pantalla.
 */
export default function RiseHeading({
  text, as: Tag = "h2", className = "", immediate = false, delay = 0, stagger = 0.06,
}: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string; immediate?: boolean; delay?: number; stagger?: number }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const inner = el.querySelectorAll<HTMLElement>("[data-w]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(
      inner,
      { yPercent: 110, rotate: 4 },
      { yPercent: 0, rotate: 0, duration: 1.15, ease: "expo.out", stagger, delay, paused: true },
    );
    let io: IntersectionObserver | null = null;
    if (immediate) tween.play();
    else {
      io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { tween.play(); io?.disconnect(); }
      }, { rootMargin: "0px 0px -12% 0px" });
      io.observe(el);
    }
    return () => { io?.disconnect(); tween.kill(); gsap.set(inner, { clearProps: "transform" }); };
  }, [immediate, delay, stagger]);

  const ws = words(text);
  return (
    <Tag ref={ref as never} className={className}>
      <span className="sr-only">{plain(text)}</span>
      <span aria-hidden>
        {ws.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <span data-w className={`inline-block origin-bottom-left will-change-transform ${w.serif ? "serif-accent" : ""} ${w.signal ? "text-signal" : ""}`}>
              {w.w}
            </span>
            {i < ws.length - 1 && "\u00A0"}
          </span>
        ))}
      </span>
    </Tag>
  );
}
