"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import site from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Portada: un video corto (la caleta entre dos acantilados) se parte en dos por el centro.
 * Cada mitad se va a su lado al desplazarte y aparece la casa con su alberca. Las dos mitades son el mismo
 * video, sincronizado; con "reducir movimiento" queda quieto en su primer cuadro, que es la foto.
 * El video se descarga una sola vez: la mitad derecha es un <canvas> que copia los cuadros de la izquierda.
 */
function Words({ text, italic }: { text: string; italic?: boolean }) {
return (
  <>
    {text.split(" ").map((word, i, arr) => (
      <span key={i}>
        <span className="w-mask">
          <span>{italic ? <em>{word}</em> : word}</span>
        </span>
        {i < arr.length - 1 ? " " : null}
      </span>
    ))}
  </>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const h = site.hero;
  const w = site.waterline;

  // Un solo video para las dos mitades: la izquierda es el <video> (se descarga una vez, como antes) y la derecha es un
  // <canvas> que copia cada cuadro que la izquierda muestra, así que las dos van siempre en el mismo cuadro. Mientras el
  // video no arranca (o con "reducir movimiento") el canvas muestra el póster, igual que la izquierda.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const a = el.querySelector<HTMLVideoElement>("video[data-media]");
    const cv = el.querySelector<HTMLCanvasElement>("canvas[data-media]");
    const ctx = cv?.getContext("2d");
    if (!a || !cv || !ctx) return;
    let alive = true;
    let live = false; // ya se copian cuadros del video (no el póster)
    const poster = new window.Image();
    poster.onload = () => {
      if (!alive || live) return;
      cv.width = poster.naturalWidth;
      cv.height = poster.naturalHeight;
      ctx.drawImage(poster, 0, 0);
    };
    poster.src = h.image.src;
    if (prefersReducedMotion()) {
      a.pause();
      return () => { alive = false; };
    }
    const draw = () => {
      if (!a.videoWidth) return;
      if (cv.width !== a.videoWidth || cv.height !== a.videoHeight) { cv.width = a.videoWidth; cv.height = a.videoHeight; }
      ctx.drawImage(a, 0, 0, cv.width, cv.height);
      live = true;
    };
    // requestVideoFrameCallback avisa en cada cuadro que el video presenta; sin él, un cuadro por fotograma de pantalla.
    const rvfc = typeof a.requestVideoFrameCallback === "function";
    let pending = false;
    let raf = 0;
    const onFrame = () => { pending = false; if (!alive) return; draw(); pending = true; a.requestVideoFrameCallback(onFrame); };
    const loop = () => { if (!alive) return; if (!a.paused) draw(); raf = requestAnimationFrame(loop); };
    const onPlaying = () => {
      draw();
      if (rvfc) { if (!pending) { pending = true; a.requestVideoFrameCallback(onFrame); } }
      else if (!raf) loop();
    };
    a.addEventListener("playing", onPlaying);
    a.addEventListener("seeked", draw);
    const start = () => { a.play().catch(() => {}); };
    if (a.readyState >= 2) start();
    else a.addEventListener("canplay", start, { once: true });
    const vis = () => { if (document.hidden) a.pause(); else start(); };
    document.addEventListener("visibilitychange", vis);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      a.removeEventListener("playing", onPlaying);
      a.removeEventListener("seeked", draw);
      a.removeEventListener("canplay", start);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [h.image.src]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    if (prefersReducedMotion()) {
      gsap.set(q("[data-villa], [data-caption]"), { autoAlpha: 0 });
      return;
    }
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // Entrada
      gsap.set(q("[data-villa]"), { autoAlpha: 0 });
      gsap.set(q("[data-caption] > *"), { autoAlpha: 0, y: 30 });
      gsap.set(q("[data-title] .w-mask > span"), { yPercent: 115 });
      const intro = gsap.timeline({ defaults: { ease: "expo.inOut" } });
      intro
        .fromTo(q("[data-seam]"), { scaleY: 0 }, { scaleY: 1, duration: 1.1, transformOrigin: "50% 0%" })
        .fromTo(q("[data-half='l']"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7 }, 0.55)
        .fromTo(q("[data-half='r']"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7 }, 0.55)
        .fromTo(q("[data-half] [data-media]"), { scale: 1.22 }, { scale: 1, duration: 2.6, ease: "expo.out" }, 0.55)
        .to(q("[data-title] .w-mask > span"), { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.07 }, 1.45)
        .fromTo(q("[data-chrome]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 1.7)
        .to(q("[data-seam]"), { autoAlpha: 0.35, duration: 0.8, ease: "power2.out" }, 2.2)
        .set(q("[data-villa]"), { autoAlpha: 1 });

      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (c) => {
        const { desktop } = c.conditions as { desktop: boolean };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: desktop ? "+=160%" : "+=130%", pin: true, scrub: 1, anticipatePin: 1 },
        });
        tl.to(q("[data-half='l']"), { xPercent: -100, ease: "power2.inOut", duration: 0.62 }, 0)
          .to(q("[data-half='r']"), { xPercent: 100, ease: "power2.inOut", duration: 0.62 }, 0)
          .to(q("[data-title='r']"), { x: () => window.innerWidth * 0.55, ease: "power2.inOut", duration: 0.62 }, 0)
          .to(q("[data-title='l']"), { x: () => -window.innerWidth * 0.55, ease: "power2.inOut", duration: 0.62 }, 0)
          .to(q("[data-seam], [data-chrome], [data-scrim]"), { autoAlpha: 0, duration: 0.15 }, 0)
          .fromTo(q("[data-villa] img"), { scale: 1.3 }, { scale: 1, duration: 0.85 }, 0)
          .fromTo(q("[data-villa-shade]"), { opacity: 0.55 }, { opacity: 0.2, duration: 0.6 }, 0)
          .to(q("[data-caption] > *"), { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.22, ease: "power2.out" }, 0.62)
          .to({}, { duration: 0.16 });
      });
    }, el);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <>
    <section ref={root} id="inicio" data-nav="dark" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-sea-deep text-foam">
      {/* Detrás: la casa con la alberca infinita */}
      <div data-villa className="grade absolute inset-0">
        <Image src={w.image.src} alt={w.image.alt} fill priority sizes="100vw" quality={82} className="object-cover" style={{ objectPosition: "40% 60%" }} />
        <div data-villa-shade className="absolute inset-0 z-[2] bg-sea-deep" style={{ opacity: 0.2 }} />
        <div className="absolute inset-x-0 bottom-0 z-[2] h-2/3 bg-gradient-to-t from-sea-deep/80 via-sea-deep/25 to-transparent" />
        <div className="absolute inset-x-0 top-0 z-[2] h-48 bg-gradient-to-b from-sea-deep/50 to-transparent" />
      </div>
      <div data-caption className="px-gutter absolute inset-x-0 bottom-0 grid gap-6 pb-[max(2.5rem,6vh)] md:grid-cols-12 md:items-end">
        <p className="label text-foam/90 md:col-span-3">{w.caption}</p>
        <p className="display max-w-[19ch] text-[clamp(1.9rem,3.4vw,3.5rem)] leading-[1.02] md:col-span-6">{w.text}</p>
      </div>

      {/* Delante: la foto aérea partida en la línea de costa */}
      {(["l", "r"] as const).map((side) => (
        <div
          key={side}
          data-half={side}
          {...(side === "l" ? { role: "img", "aria-label": h.image.alt } : { "aria-hidden": true })}
          className={`absolute inset-y-0 w-1/2 overflow-hidden ${side === "l" ? "left-0" : "right-0"}`}
        >
          <div className={`absolute inset-y-0 w-[100vw] ${side === "l" ? "left-0" : "right-0"}`}>
            {side === "l" ? (
              <video
                data-media
                muted
                loop
                playsInline
                preload="auto"
                poster={h.image.src}
                aria-hidden
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: "48% 50%" }}
              >
                {/* Con "reducir movimiento" ninguna fuente aplica: se queda el póster y el video no se descarga. */}
                <source media="(max-width: 767px) and (prefers-reduced-motion: no-preference)" src={h.video.mobileSrc} type="video/mp4" />
                <source media="(prefers-reduced-motion: no-preference)" src={h.video.src} type="video/mp4" />
              </video>
            ) : (
              // La mitad derecha copia los cuadros de la izquierda: mismo encuadre (object-fit), sin segunda descarga.
              <canvas data-media aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: "48% 50%" }} />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-sea-deep/35 via-transparent to-sea-deep/45" />
          </div>
        </div>
      ))}
      <div data-seam aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-foam/70" />
      {/* Sombra arriba (detrás de la barra) y abajo (detrás de las etiquetas) para que el texto chico se lea sobre el cielo
          y los brillos del agua (contraste AA). Se va con la barra y las etiquetas cuando la portada se abre. */}
      <div data-scrim aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-sea-deep/55 to-transparent md:h-36 md:from-sea-deep/65" />
      <div data-scrim aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-sea-deep/50 to-transparent md:h-32 md:from-sea-deep/60" />

      <h1 className="sr-only">{`${h.titleTop} ${h.titleBottom}`}</h1>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <p data-title="r" className="display absolute left-[40%] top-[19%] whitespace-nowrap text-[clamp(2.9rem,9.2vw,10rem)] md:left-1/2 md:top-[17%] md:pl-[clamp(0.9rem,2vw,2rem)]">
          <span className="block"><Words text={h.titleTop.split(" ").slice(0, -1).join(" ")} /></span>
          <span className="block"><Words text={h.titleTop.split(" ").slice(-1).join(" ")} /></span>
        </p>
        <p data-title="l" className="display absolute bottom-[22%] right-[28%] whitespace-nowrap text-right text-[clamp(2.9rem,9.2vw,10rem)] md:bottom-[19%] md:right-1/2 md:pr-[clamp(0.9rem,2vw,2rem)]">
          <span className="block"><Words text={h.titleBottom} italic /></span>
        </p>
      </div>

      <div className="px-gutter absolute inset-x-0 bottom-0 flex items-end justify-between pb-6 md:pb-8">
        <p data-chrome className="label halo max-w-[34ch] text-foam">{h.label}</p>
        <a data-chrome href="#propiedades" className="label halo group flex items-center gap-3 text-foam">
          <span className="u-link">{h.searchLabel}</span>
          <span className="relative block h-8 w-px overflow-hidden bg-foam/25">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_2.2s_cubic-bezier(0.76,0,0.24,1)_infinite] bg-foam" />
          </span>
        </a>
      </div>
    </section>

    {/* Con "reducir movimiento" la portada no se abre: la casa y "La línea del agua" se muestran aquí, quietas, como
        quedan al final de la animación. Con movimiento este bloque no existe (display: none) y su foto no se descarga. */}
    <section data-nav="dark" className="relative hidden h-[100svh] min-h-[560px] overflow-hidden bg-sea-deep text-foam motion-reduce:block">
      <div className="grade absolute inset-0">
        <Image src={w.image.src} alt={w.image.alt} fill sizes="100vw" quality={82} className="object-cover" style={{ objectPosition: "40% 60%" }} />
        <div className="absolute inset-0 z-[2] bg-sea-deep" style={{ opacity: 0.2 }} />
        <div className="absolute inset-x-0 bottom-0 z-[2] h-2/3 bg-gradient-to-t from-sea-deep/80 via-sea-deep/25 to-transparent" />
        <div className="absolute inset-x-0 top-0 z-[2] h-48 bg-gradient-to-b from-sea-deep/50 to-transparent" />
      </div>
      <div className="px-gutter absolute inset-x-0 bottom-0 z-[3] grid gap-6 pb-[max(2.5rem,6vh)] md:grid-cols-12 md:items-end">
        <p className="label text-foam/90 md:col-span-3">{w.caption}</p>
        <p className="display max-w-[19ch] text-[clamp(1.9rem,3.4vw,3.5rem)] leading-[1.02] md:col-span-6">{w.text}</p>
      </div>
    </section>
    </>
  );
}
