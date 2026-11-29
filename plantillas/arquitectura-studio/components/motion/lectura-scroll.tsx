// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type ScrollReadingProps = {
  text: string;
  /** Classes for the heading box (grid placement and such). */
  className?: string;
  /** Classes for the type itself. */
  textClassName?: string;
  /** How visible a word is before the reader gets to it (0 to 1). */
  dim?: number;
  /** Scroll share, in timeline seconds, between one word lighting up and the next. */
  step?: number;
  /** Where the last word is fully lit, as a ScrollTrigger end position. */
  endAt?: string;
};

/**
 * A paragraph that lights up word by word as it scrolls through the screen,
 * tied to the scroll position (scrolling back dims it again).
 */
export default function ScrollReading({
  text,
  className = "",
  textClassName = "",
  dim = 0.14,
  step = 0.04,
  endAt = "center center",
}: ScrollReadingProps) {
  const box = useRef<HTMLHeadingElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-palabra]"),
        { opacity: dim },
        {
          opacity: 1,
          duration: 0.5,
          ease: "none",
          stagger: step,
          scrollTrigger: { trigger: el, start: "top 92.5%", end: endAt, scrub: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [text, dim, step, endAt]);

  return (
    <h2 ref={box} className={className} aria-label={text}>
      <span className={`block ${textClassName}`} aria-hidden>
        {words.map((w, i) => (
          <span key={i}>
            <span data-palabra className="inline-block will-change-[opacity]">
              {w}
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </h2>
  );
}
