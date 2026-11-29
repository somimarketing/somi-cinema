"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** Cursor de punto pequeño. Solo en puntero fino; crece sobre enlaces. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const el = dot.current;
    if (!fine || !el) return;
    document.documentElement.classList.add("has-cursor");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const xTo = gsap.quickTo(el, "x", { duration: reduced ? 0 : 0.18, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: reduced ? 0 : 0.18, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const hot = (e.target as HTMLElement)?.closest?.("a,button");
      el.dataset.hot = hot ? "1" : "0";
      el.style.opacity = "1";
    };
    const leave = () => (el.style.opacity = "0");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div
      ref={dot}
      aria-hidden
      data-hot="0"
      className="pointer-events-none fixed left-0 top-0 z-[100] -ml-[4px] -mt-[4px] size-[8px] rounded-full bg-white opacity-0 mix-blend-difference transition-[width,height,margin] duration-300 data-[hot=1]:-ml-[11px] data-[hot=1]:-mt-[11px] data-[hot=1]:size-[22px]"
    />
  );
}
