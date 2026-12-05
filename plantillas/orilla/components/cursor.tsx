"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** Etiqueta que sigue al cursor sobre elementos con data-cursor="Texto". Solo con puntero fino. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "expo.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "expo.out" });
    const label = el.querySelector("span")!;
    let active = false;
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      if (t && !active) {
        active = true;
        label.textContent = t.dataset.cursor || "";
        gsap.to(el, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "expo.out" });
      } else if (!t && active) {
        active = false;
        gsap.to(el, { scale: 0.4, autoAlpha: 0, duration: 0.4, ease: "expo.out" });
      }
    };
    const leave = () => { active = false; gsap.to(el, { autoAlpha: 0, duration: 0.3 }); };
    gsap.set(el, { scale: 0.4, autoAlpha: 0, xPercent: -50, yPercent: -50 });
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);
  return (
    // Invisible hasta que GSAP lo muestra: sin puntero fino (tabletas, pantallas táctiles) nunca aparece en la esquina.
    <div ref={ref} aria-hidden className="pointer-events-none invisible fixed left-0 top-0 z-[60] hidden h-[88px] w-[88px] items-center justify-center rounded-full bg-salt/90 text-ink opacity-0 backdrop-blur-sm md:flex">
      <span className="label" />
    </div>
  );
}
