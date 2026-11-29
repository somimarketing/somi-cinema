"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * MotionDirector: animaciones por atributo, código propio.
 *  data-split      titular dividido en palabras (componente <Split/>)
 *  data-rise       sube y aparece al entrar en pantalla (data-delay en s)
 *  data-fade       solo aparece
 *  data-parallax   desplazamiento ligado al scroll (valor = fracción, ej. 0.12)
 *  data-zoom       la imagen interior se acerca suavemente con el scroll
 */
export default function MotionDirector() {
  const pathname = usePathname();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("motion-ready");
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        const words = el.querySelectorAll<HTMLElement>(".sw > span");
        const stagger = Number(el.dataset.stagger || 0.055);
        gsap.fromTo(words, { y: 0, yPercent: 105 }, {
          y: 0, yPercent: 0, duration: 1.05, ease: "power4.out", stagger,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 28 }, {
          opacity: 1, y: 0, duration: 1.1, ease: "power3.out", delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onComplete() { el.style.transform = "none"; },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.fromTo(el, { opacity: 0 }, {
          opacity: 1, duration: 1.4, ease: "power2.out", delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = Number(el.dataset.parallax || 0.1);
        gsap.fromTo(el, { yPercent: amt * 100 }, {
          yPercent: -amt * 100, ease: "none",
          scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
        gsap.fromTo(el, { scale: 1.14 }, {
          scale: 1, ease: "none",
          scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });

    const t = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => { clearTimeout(t); ctx.revert(); };
  }, [pathname]);
  return null;
}
