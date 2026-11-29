"use client";

import { Fragment } from "react";
import MaskedWords from "@/components/motion/palabras-mascara";
import { parseEmphasis } from "./RichText";

/**
 * Titular con revelado por palabras: cada palabra sube desde su propia máscara (MaskedWords).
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
                <MaskedWords
                  text={text}
                  start={trigger}
                  step={0.06}
                  duration={1.2}
                  ease="expo.out"
                  depth={115}
                  delay={baseDelay + li * 0.12 + si * 0.08}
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
