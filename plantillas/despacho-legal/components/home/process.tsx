"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

/** Pasos gigantes en gris claro que se rellenan de tinta al pasar por el centro de la pantalla. */
export default function ProcessSteps({ steps }: { steps: string[] }) {
  return (
    <ol className="gx">
      {steps.map((s, i) => <Step key={s} n={i + 1} label={s} />)}
    </ol>
  );
}

function Step({ n, label }: { n: number; label: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "start 35%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const bg = useTransform(fill, (f) => `linear-gradient(90deg, var(--c-ink) ${f}, var(--c-mist) ${f})`);
  return (
    <li ref={ref} className="border-b border-line">
      <motion.span
        className="t-process block py-[0.06em] text-transparent [-webkit-background-clip:text] [background-clip:text]"
        style={{ backgroundImage: bg }}
      >
        {String(n).padStart(2, "0")} {label}
      </motion.span>
    </li>
  );
}
