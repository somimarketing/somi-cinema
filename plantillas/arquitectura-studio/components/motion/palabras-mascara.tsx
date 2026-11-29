// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

type MaskedWordsProps = {
  text: string;
  className?: string;
  /** Seconds before the first word starts rising. */
  delay?: number;
  /** Seconds between one word and the next. */
  step?: number;
  /** Seconds each word takes to rise. */
  duration?: number;
  ease?: string;
  /** Where each word starts, below its own mask, as a percentage of its height. */
  depth?: number;
  /** "load" plays once fonts are ready; "view" waits until the text reaches the lower edge of the screen. */
  start?: "load" | "view";
};

/**
 * Each word sits in its own clipping box and rises into place from below,
 * one after another. The clipping boxes are styled by `.mw-word-mask` in globals.css.
 */
export default function MaskedWords({
  text,
  className = "",
  delay = 0,
  step = 0.06,
  duration = 1.2,
  ease = "expo.out",
  depth = 115,
  start = "view",
}: MaskedWordsProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let live = true;
    let ctx: gsap.Context | undefined;
    let pieces: SplitText | undefined;

    const build = () => {
      if (!live) return;
      ctx = gsap.context(() => {
        pieces = SplitText.create(el, { type: "words", mask: "words", wordsClass: "mw-word", aria: "none" });
        const rise = gsap.fromTo(
          pieces.words,
          { yPercent: depth },
          { yPercent: 0, duration, ease, delay, stagger: step, paused: start === "view" },
        );
        if (start === "view") {
          ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => rise.play() });
        }
      }, el);
    };

    if (document.fonts) document.fonts.ready.then(build);
    else build();

    return () => {
      live = false;
      ctx?.revert();
      pieces?.revert();
    };
  }, [text, delay, step, duration, ease, depth, start]);

  return (
    <span ref={ref} className={`inline-block whitespace-normal text-left ${className}`}>
      {text}
    </span>
  );
}
