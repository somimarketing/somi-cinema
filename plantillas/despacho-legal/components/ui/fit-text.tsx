"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Ajusta el tamaño de fuente para que el texto ocupe exactamente el ancho del contenedor. */
export function FitText({ children, className }: { children: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const txt = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);
  useEffect(() => {
    const fit = () => {
      if (!box.current || !txt.current) return;
      const prev = txt.current.style.fontSize;
      txt.current.style.fontSize = "100px";
      const w = txt.current.getBoundingClientRect().width;
      if (w > 0) {
        const next = Math.floor((box.current.clientWidth / w) * 100 * 100) / 100;
        txt.current.style.fontSize = `${next}px`;
        setSize(next);
      } else {
        txt.current.style.fontSize = prev;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [children]);
  return (
    <div ref={box} className="w-full overflow-hidden">
      <span ref={txt} className={cn("inline-block whitespace-nowrap", className)} style={{ fontSize: size ? `${size}px` : "22vw", visibility: size ? "visible" : "hidden" }}>
        {children}
      </span>
    </div>
  );
}
