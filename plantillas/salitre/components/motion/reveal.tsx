"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/** Revela a sus hijos directos con un desplazamiento corto al entrar en pantalla. */
export default function Reveal({ children, className, y = 28, stagger = 0.08, delay = 0 }: { children: ReactNode; className?: string; y?: number; stagger?: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = Array.from(el.children);
      gsap.set(items, { y, opacity: 0 });
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => gsap.to(items, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger, delay }),
      });
    }, el);
    return () => ctx.revert();
  }, [y, stagger, delay]);
  return <div ref={ref} className={className}>{children}</div>;
}
