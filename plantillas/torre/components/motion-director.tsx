"use client";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Animaciones declarativas por atributo:
 *  data-pin-over         la sección se queda fija mientras la siguiente sube encima
 *  data-parallax="0.15"  desplazamiento vertical relativo (scrub)
 *  data-speed="-80"      desplaza el elemento N px durante su paso por pantalla
 *  data-slide-up        el panel sube desde abajo mientras su sección entra
 *  data-blur-in          entra con desenfoque y opacidad (scrub)
 *  data-rise             hijos directos aparecen escalonados al entrar
 *  data-split-in="left|right"  palabras grandes que llegan desde los lados
 */
export default function MotionDirector() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    const id = requestAnimationFrame(() => {
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)" },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;

          gsap.utils.toArray<HTMLElement>("[data-pin-over]").forEach((el) => {
            if (el.dataset.pinOver === "desktop" && !desktop) return;
            ScrollTrigger.create({
              trigger: el,
              start: el.offsetHeight > window.innerHeight ? "bottom bottom" : "top top",
              end: "+=100%",
              pin: true,
              pinSpacing: false,
            });
            // ligera atenuación mientras la siguiente sección lo cubre
            const dim = el.querySelector<HTMLElement>("[data-dim]");
            if (dim)
              gsap.fromTo(dim, { opacity: 0 }, {
                opacity: 0.35, ease: "none",
                scrollTrigger: { trigger: el, start: el.offsetHeight > window.innerHeight ? "bottom bottom" : "top top", end: "+=100%", scrub: true },
              });
          });

          gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
            const amt = parseFloat(el.dataset.parallax || "0.15");
            gsap.fromTo(el, { yPercent: -amt * 100 }, {
              yPercent: amt * 100, ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
            const px = parseFloat(el.dataset.speed || "0") * (desktop ? 1 : 0.5);
            gsap.fromTo(el, { y: -px / 2 }, {
              y: px / 2, ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-slide-up]").forEach((el) => {
            if (!desktop) return;
            gsap.fromTo(el, { yPercent: 45 }, {
              yPercent: 0, ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "top top", scrub: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-blur-in]").forEach((el) => {
            gsap.fromTo(el, { filter: "blur(14px)", opacity: 0.15, y: 24 }, {
              filter: "blur(0px)", opacity: 1, y: 0, ease: "power1.out",
              scrollTrigger: { trigger: el, start: "top 98%", end: "top 62%", scrub: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-split-in]").forEach((el) => {
            const dir = el.dataset.splitIn === "right" ? 1 : el.dataset.splitIn === "left" ? -1 : 0;
            gsap.fromTo(el, { xPercent: dir * 18, opacity: 0.2, filter: "blur(10px)" }, {
              xPercent: 0, opacity: 1, filter: "blur(0px)", ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 100%", end: "top 55%", scrub: true },
            });
          });

          gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
            gsap.from(el.children, {
              y: 28, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          });
        },
      );
      ScrollTrigger.refresh();
    });
    return () => { cancelAnimationFrame(id); mm.revert(); };
  }, []);
  return null;
}
