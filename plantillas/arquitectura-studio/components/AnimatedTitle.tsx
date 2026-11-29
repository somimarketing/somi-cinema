"use client";

import { Fragment } from "react";
import SplitText from "@/components/motion/SplitText";
import { parseEmphasis } from "./RichText";

/**
 * Titular con revelado por palabras (SplitText de components/motion, "rise" con máscara).
 * Cada elemento de `lines` es una línea; *palabra* va en itálica serif.
 */
export default function AnimatedTitle({
  lines,
  className = "",
  trigger = "view",
  baseDelay = 0,
  as: Tag = "h2",
}: {
  lines: string[];
  className?: string;
  trigger?: "view" | "load";
  baseDelay?: number;
  as?: "h1" | "h2";
}) {
  const plain = lines.join(" ").replace(/\*/g, "");
  return (
    <Tag className={className} aria-label={plain}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {parseEmphasis(line).map((seg, si) => {
            const text = seg.text.trim();
            if (!text) return null;
            return (
              <Fragment key={si}>
                {si > 0 ? " " : null}
              <SplitText
                tag="span"
                text={text}
                splitType="words"
                mask
                trigger={trigger}
                delay={60}
                duration={1.2}
                ease="expo.out"
                textAlign="left"
                rootMargin="0px"
                from={{ yPercent: 115 }}
                to={{ yPercent: 0, delay: baseDelay + li * 0.12 + si * 0.08 }}
                className={seg.em ? "em pr-[0.06em]" : ""}
              />
              </Fragment>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
