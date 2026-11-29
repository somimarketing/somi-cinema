// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

type FocusHighlightProps = {
  text: string;
  /** Words or phrases inside `text` that get the accent colour. */
  words: string[];
  /** Accent colour; any CSS colour, variables included. */
  color?: string;
  className?: string;
  /** Blur, in pixels, the text comes into focus from. */
  blur?: number;
  /** Seconds the focus and fade take. */
  focusDuration?: number;
  /** Seconds after entering the screen before the colour starts to sweep in. */
  sweepDelay?: number;
  /** Seconds the colour sweep takes. */
  sweepDuration?: number;
  /** Share of the text that must be on screen to start. */
  amount?: number;
  /** How far above the bottom of the screen that share must be, as a CSS margin. */
  edge?: `${number}%` | `${number}px`;
};

type Piece = { text: string; on: boolean };

const isLetter = (ch: string | undefined) => !!ch && /[\p{L}\p{N}]/u.test(ch);

/** Cuts `text` into plain and accented pieces, matching whole words only. */
function cut(text: string, words: string[]): Piece[] {
  const marks: [number, number][] = [];
  for (const w of words) {
    let from = 0;
    while (w && from <= text.length) {
      const at = text.indexOf(w, from);
      if (at < 0) break;
      const end = at + w.length;
      if (!isLetter(text[at - 1]) && !isLetter(text[end]) && !marks.some(([a, b]) => at < b && end > a)) marks.push([at, end]);
      from = end;
    }
  }
  marks.sort((a, b) => a[0] - b[0]);
  const out: Piece[] = [];
  let pos = 0;
  for (const [a, b] of marks) {
    if (a > pos) out.push({ text: text.slice(pos, a), on: false });
    out.push({ text: text.slice(a, b), on: true });
    pos = b;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), on: false });
  return out;
}

/**
 * A line that comes into focus when it reaches the screen, after which a few
 * of its words fill with the accent colour from left to right.
 */
export default function FocusHighlight({
  text,
  words,
  color = "currentColor",
  className = "",
  blur = 6,
  focusDuration = 0.8,
  sweepDelay = 0.5,
  sweepDuration = 1.2,
  amount = 0.4,
  edge = "-15%",
}: FocusHighlightProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount, margin: `0px 0px ${edge} 0px` });
  const calm = useReducedMotion();
  const start = { opacity: 0, filter: `blur(${blur * 0.75}px)` };
  const end = { opacity: 1, filter: "blur(0px)" };

  return (
    <motion.span
      ref={ref}
      className={`block will-change-[filter,opacity] ${className}`}
      initial={calm ? false : start}
      animate={calm || seen ? end : start}
      transition={{ duration: focusDuration, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {cut(text, words).map((p, i) =>
        p.on ? (
          <motion.span
            key={i}
            className="inline"
            style={{
              backgroundImage: `linear-gradient(90deg, ${color} 0 50%, currentColor 50% 100%)`,
              backgroundSize: "200% 100%",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              WebkitBoxDecorationBreak: "clone",
              boxDecorationBreak: "clone",
            }}
            initial={calm ? false : { backgroundPosition: "100% 0%" }}
            animate={{ backgroundPosition: calm || seen ? "0% 0%" : "100% 0%" }}
            transition={{ duration: sweepDuration, delay: sweepDelay, ease: [0.42, 0, 0.58, 1] }}
          >
            {p.text}
          </motion.span>
        ) : (
          p.text
        ),
      )}
    </motion.span>
  );
}
