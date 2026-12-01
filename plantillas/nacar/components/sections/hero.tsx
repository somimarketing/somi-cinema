"use client";
import { useEffect, useRef } from "react";
import NextImage from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import site from "@/content/site.config";
import { waLink } from "@/lib/wa";
import Split from "@/components/motion/split";
import { Arrow, Dato, WhatsAppGlyph } from "@/components/ui";

/**
 * Portada: un arco (el motivo de la clínica) se levanta desde el borde
 * inferior con la foto dentro. Al hacer scroll el arco se abre hasta
 * llenar la pantalla; la foto es clara, así que el texto encima va en tinta.
 * Escritorio: escena fija con scrub. Móvil: arco en flujo.
 */
export default function Hero() {
  const h = site.hero;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const arch = useRef<HTMLDivElement>(null);
  const archImg = useRef<HTMLDivElement>(null);
  const textLayer = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const mArch = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mm = gsap.matchMedia();

    // Intro de palabras y bloques (todas las anchuras)
    const ctx = gsap.context(() => {
      if (reduce) return;
      const words = section.current!.querySelectorAll<HTMLElement>("[data-split-manual] .sw > span");
      gsap.fromTo(words, { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, duration: 1.3, ease: "power4.out", stagger: 0.07, delay: 0.25 });
      gsap.fromTo(section.current!.querySelectorAll("[data-hero-in]"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.08, delay: 0.85 });
    }, section);

    mm.add("(min-width: 1024px)", () => {
      const st = stage.current!;
      const el = arch.current!;
      const state = { intro: reduce ? 1 : 0, p: 0 };
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      const clamp = (v: number) => Math.min(1, Math.max(0, v));
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

      const render = () => {
        const W = st.clientWidth;
        const H = st.clientHeight;
        const w0 = Math.min(W * 0.27, H * 0.62);
        const top0 = H * 0.25;
        const pe = ease(clamp(state.p / 0.8));
        const left = lerp((W - w0) / 2, 0, pe);
        const right = left;
        const top = lerp(lerp(H, top0, state.intro), 0, pe);
        const r = lerp(w0 / 2, 0, pe);
        el.style.clipPath = `inset(${top}px ${right}px 0px ${left}px round ${r}px ${r}px 0 0 / ${r}px ${r}px 0 0)`;
        archImg.current!.style.transform = `scale(${lerp(0.8, 1, pe) + (1 - state.intro) * 0.06})`;
        const tp = clamp(state.p / 0.32);
        textLayer.current!.style.opacity = String(1 - tp);
        textLayer.current!.style.transform = `translateY(${-tp * 60}px)`;
        const op = clamp((state.p - 0.66) / 0.24);
        overlay.current!.style.opacity = String(op);
        overlay.current!.style.transform = `translateY(${(1 - op) * 30}px)`;
        overlay.current!.style.pointerEvents = op > 0.5 ? "auto" : "none";
      };
      render();

      const intro = reduce ? null : gsap.to(state, { intro: 1, duration: 1.6, ease: "power4.out", delay: 0.1, onUpdate: render });
      const scrub = gsap.to(state, {
        p: 1, ease: "none", onUpdate: render,
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: reduce ? true : 0.7, invalidateOnRefresh: true },
      });
      const onResize = () => render();
      window.addEventListener("resize", onResize);
      return () => { intro?.kill(); scrub.scrollTrigger?.kill(); scrub.kill(); window.removeEventListener("resize", onResize); };
    });

    mm.add("(max-width: 1023px)", () => {
      if (reduce) return;
      gsap.fromTo(mArch.current, { clipPath: "inset(100% 0 0 0 round 999px 999px 0 0)" }, { clipPath: "inset(0% 0 0 0 round 999px 999px 0 0)", duration: 1.6, ease: "power4.out", delay: 0.35 });
      gsap.fromTo(mArch.current!.querySelector("img"), { scale: 1.2 }, { scale: 1, duration: 2, ease: "power3.out", delay: 0.35 });
    });

    return () => { ctx.revert(); mm.revert(); };
  }, []);

  const imgStyle = { objectPosition: h.image.focus };

  return (
    <section ref={section} id="top" className="relative lg:h-[280vh]" aria-label="Portada">
      {/* Escritorio */}
      <div ref={stage} className="sticky top-0 hidden h-svh overflow-hidden lg:block">
        <div ref={arch} className="absolute inset-0 will-change-[clip-path]" style={{ clipPath: "inset(25% 36.5% 0 36.5% round 200px 200px 0 0)" }}>
          <div ref={archImg} className="absolute inset-0 origin-[50%_100%]">
            <NextImage src={h.image.src} alt={h.image.alt} fill priority sizes="100vw" className="object-cover" style={imgStyle} />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(244,241,235,0)_40%,rgba(244,241,235,0.78)_100%)]" />
        </div>

        <div ref={textLayer} className="gx pointer-events-none absolute inset-0 pt-[calc(var(--header-h)+5vh)]">
          <h1 className="t-hero relative" aria-label={`${h.lineOne} ${h.lineTwo} ${h.accentWord}`}>
            <Split as="span" mode="manual" className="block" parts={h.lineOne} />
            <Split as="span" mode="manual" className="block text-right" parts={h.lineTwo} />
            <Split as="span" mode="manual" className="block pl-[14vw]" parts={[{ t: h.accentWord, it: true }]} />
          </h1>
          <div className="pointer-events-auto absolute bottom-[6vh] left-[var(--gx)] w-[min(360px,calc(36.5vw-var(--gx)-24px))]">
            <p data-hero-in className="t-body text-ink/80"><Dato text={h.intro} /></p>
            <div data-hero-in className="mt-7 flex flex-wrap gap-2">
              <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ink"><WhatsAppGlyph />{h.cta}</a>
              <a href="#tratamientos" className="btn btn-line">{h.secondary}<Arrow dir="down" /></a>
            </div>
          </div>
          <div data-hero-in className="absolute bottom-[6vh] right-[var(--gx)] flex flex-col items-end gap-3 text-right">
            <p className="t-label text-muted">{h.caption}</p>
            <p className="t-label flex items-center gap-2"><span className="relative block h-8 w-px overflow-hidden bg-line"><span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_2.2s_var(--ease-in-out-soft)_infinite] bg-ink" /></span>{h.scrollHint}</p>
          </div>
        </div>

        <div ref={overlay} className="gx absolute inset-x-0 bottom-0 flex items-end justify-between gap-10 pb-[7vh] text-ink opacity-0">
          <p className="t-display max-w-[13ch]">
            {h.overlayTitle} <span className="it">{h.overlayAccent}</span>
          </p>
          <div className="flex shrink-0 flex-col items-end gap-5">
            <p className="t-label text-ink/80"><Dato text={h.overlayNote} /></p>
            <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ink"><WhatsAppGlyph />{h.cta}<Arrow /></a>
          </div>
        </div>
      </div>

      {/* Móvil y tableta */}
      <div className="lg:hidden">
        <div className="gx pt-[calc(var(--header-h)+28px)]">
          <h1 className="t-hero" aria-label={`${h.lineOne} ${h.lineTwo} ${h.accentWord}`}>
            <Split as="span" mode="manual" className="block" parts={h.lineOne} />
            <Split as="span" mode="manual" className="block" parts={h.lineTwo} />
            <Split as="span" mode="manual" className="block text-right" parts={[{ t: h.accentWord, it: true }]} />
          </h1>
          <p data-hero-in className="t-body mt-7 max-w-[38ch] text-ink/80"><Dato text={h.intro} /></p>
          <div data-hero-in className="mt-6 flex flex-wrap gap-2">
            <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ink"><WhatsAppGlyph />{h.cta}</a>
            <a href="#tratamientos" className="btn btn-line">{h.secondary}</a>
          </div>
        </div>
        <div className="gx mt-10">
          <div ref={mArch} className="relative mx-auto aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-t-[999px]">
            <NextImage src={h.image.src} alt={h.image.alt} fill priority sizes="(max-width: 1023px) 100vw" className="object-cover" style={imgStyle} />
          </div>
        </div>
      </div>
    </section>
  );
}
