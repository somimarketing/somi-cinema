"use client";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Animaciones por atributo, una sola instancia para toda la página:
 *  data-horizon        la imagen se abre desde una línea horizontal al centro, como el horizonte
 *  data-parallax="0.1" desplazamiento vertical relativo al pasar por pantalla (scrub)
 *  data-rise           los hijos directos suben escalonados al entrar
 *  data-fade           aparece con desplazamiento corto
 *  data-draw           una línea que se dibuja de izquierda a derecha al entrar
 *  data-rays           la bruma y los rayos de luz se encienden y giran poco a poco al pasar (como el sol de la portada)
 */
export default function MotionDirector() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    const id = requestAnimationFrame(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-horizon]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(49.5% 0% 49.5% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.6,
              ease: "expo.inOut",
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            },
          );
          const img = el.querySelector("img");
          if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 2.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        });

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax || "0.08");
          gsap.fromTo(el, { yPercent: -amt * 100 }, {
            yPercent: amt * 100,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
          gsap.fromTo(el.children, { y: 36, opacity: 0 }, {
            y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.08,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
          gsap.fromTo(el, { y: 24, opacity: 0 }, {
            y: 0, opacity: 1, duration: 1.1, ease: "expo.out", delay: parseFloat(el.dataset.fade || "0"),
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-rays]").forEach((el) => {
          gsap.fromTo(el, { opacity: 0.45, yPercent: -4 }, {
            opacity: 1, yPercent: 4, ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-draw]").forEach((el) => {
          gsap.fromTo(el, { scaleX: 0 }, {
            scaleX: 1, transformOrigin: "0% 50%", duration: 1.6, ease: "expo.inOut",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          });
        });
      });
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(id);
      mm.revert();
    };
  }, []);
  return null;
}
