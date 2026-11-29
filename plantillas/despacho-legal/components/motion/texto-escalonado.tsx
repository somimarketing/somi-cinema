// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { Fragment, useRef, type Ref } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

type Tag = "h1" | "h2" | "h3" | "p" | "span";
type Curve = [number, number, number, number];

type StepTextProps = {
  text: string;
  as?: Tag;
  className?: string;
  /** Seconds between one word and the next. */
  stagger?: number;
  /** Seconds each word takes. */
  duration?: number;
  /** Cubic-bezier for the plain rise; the soft rise always runs at an even pace. */
  curve?: Curve;
  /** Soft rise: words also come out of a blur and settle with a small overshoot. */
  soft?: boolean;
  /** Distance each word rises, in pixels. */
  rise?: number;
};

/**
 * Words rise into place one after another when the text enters the screen.
 * A newline in `text` starts a new row; the stagger keeps counting across rows.
 */
export default function StepText({
  text,
  as = "p",
  className = "",
  stagger = 0.08,
  duration = 1,
  curve,
  soft = false,
  rise = 40,
}: StepTextProps) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true });
  const calm = useReducedMotion();
  const El = motion[as] as typeof motion.p;

  const rows = text.split("\n").map((row) => row.split(" ").filter(Boolean));
  let n = 0;

  const hidden = soft ? { opacity: 0, y: rise, filter: "blur(10px)" } : { opacity: 0, y: rise };
  const shown = soft
    ? { opacity: [0, 0.7, 1], y: [rise, -rise / 8, 0], filter: ["blur(10px)", "blur(5px)", "blur(0px)"] }
    : { opacity: 1, y: 0 };
  const rest = soft ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 1, y: 0 };

  return (
    <El ref={ref as Ref<HTMLParagraphElement>} className={`block whitespace-pre-wrap ${className}`}>
      {rows.map((words, r) => (
        <Fragment key={r}>
          {r > 0 ? <br /> : null}
          {words.map((w, i) => {
            const order = n++;
            const last = i === words.length - 1;
            return (
              <motion.span
                key={i}
                className="inline-block will-change-[transform,filter,opacity]"
                initial={calm ? false : hidden}
                animate={calm ? rest : seen ? shown : hidden}
                transition={{
                  duration,
                  delay: order * stagger,
                  ease: soft ? "linear" : (curve ?? "linear"),
                  ...(soft ? { times: [0, 0.5, 1] } : {}),
                }}
              >
                {last ? w : `${w} `}
              </motion.span>
            );
          })}
        </Fragment>
      ))}
    </El>
  );
}
