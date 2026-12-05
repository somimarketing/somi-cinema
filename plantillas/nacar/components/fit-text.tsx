"use client";
import { useEffect, useRef } from "react";

/** Ajusta el tamaño de una palabra para que llene exactamente su contenedor. */
export default function FitText({ text, className = "" }: { text: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const span = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fit = () => {
      const b = box.current, s = span.current;
      if (!b || !s) return;
      s.style.fontSize = "100px";
      const w = s.getBoundingClientRect().width;
      if (w) s.style.fontSize = `${(100 * b.clientWidth) / w}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [text]);
  return (
    <div ref={box} className={`w-full ${className}`} aria-hidden>
      {/* Sin transición: con movimiento reducido la regla global activa transiciones de 0.01 ms en todo,
          la medida se leía a medio cambio y la palabra crecía hasta 10000px. */}
      <span ref={span} className="inline-block whitespace-nowrap" style={{ fontSize: "34vw", transition: "none" }}>{text}</span>
    </div>
  );
}
