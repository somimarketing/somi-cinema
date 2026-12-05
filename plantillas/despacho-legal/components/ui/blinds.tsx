"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Persianas: franjas horizontales que engrosan con el scroll y tapan o descubren lo que hay detrás.
 * mode "close": las franjas crecen hasta formar un bloque sólido (fin de imagen).
 * mode "open": empiezan sólidas y se adelgazan (inicio de imagen).
 */
export function Blinds({ count = 12, color = "var(--c-paper)", className, mode = "close", offset }: {
  count?: number; color?: string; className?: string; mode?: "close" | "open"; offset?: [string, string];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    offset: (offset ?? ["start end", "end start"]) as any,
  });
  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none flex flex-col", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <Bar key={i} i={i} count={count} progress={scrollYProgress} color={color} mode={mode} />
      ))}
    </div>
  );
}

function Bar({ i, count, progress, color, mode }: { i: number; count: number; progress: MotionValue<number>; color: string; mode: "close" | "open" }) {
  // Las franjas de abajo (close) o de arriba (open) son más gruesas desde el inicio.
  const weight = mode === "close" ? (i + 1) / count : (count - i) / count;
  const base = 0.04 + weight * weight * 0.55;
  const h = useTransform(progress, [0, 1], mode === "close" ? [base, Math.min(1, base + 0.75)] : [Math.min(1, base + 0.6), base * 0.4]);
  const scaleY = useTransform(h, (v) => Math.max(0.03, Math.min(1, v)));
  return (
    <div className="relative flex-1">
      <motion.div
        className={cn("absolute inset-x-0", mode === "close" ? "bottom-0 origin-bottom" : "top-0 origin-top")}
        style={{ height: "100%", scaleY, background: color }}
      />
    </div>
  );
}
