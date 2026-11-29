"use client";
import { useEffect, useRef } from "react";
import NextImage from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import site from "@/content/site.config";
import { waLink } from "@/lib/wa";
import Split from "@/components/motion/split";
import { Arrow, Dato, WhatsAppGlyph } from "@/components/ui";

/** Cierre: la foto se abre desde un marco hasta llenar la pantalla. */
export default function Closing() {
  const c = site.closing;
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(frame.current, { clipPath: "inset(7% 6% 0% 6% round 18px)" }, {
        clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
        scrollTrigger: { trigger: frame.current, start: "top 95%", end: "top 15%", scrub: 0.6 },
      });
      gsap.fromTo(img.current, { scale: 1.2 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom bottom", scrub: 0.6 },
      });
    });
    return () => ctx.revert();
  }, []);
  return (
    <section className="relative" aria-label="Agenda tu valoración">
      <div ref={frame} className="relative min-h-[100svh] overflow-hidden bg-olive text-pearl">
        <div ref={img} className="absolute inset-0">
          <NextImage src={c.image.src} alt={c.image.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: c.image.focus }} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(24,26,21,0.25)_0%,rgba(24,26,21,0.35)_45%,rgba(24,26,21,0.82)_100%)]" />
        <div className="gx relative flex min-h-[100svh] flex-col justify-end pb-[9vh] pt-[22vh]">
          <Split className="t-hero max-w-[12ch]" parts={[{ t: c.title, br: true }, { t: c.titleAccent, it: true }]} stagger={0.06} />
          <div className="mt-12 flex flex-col gap-8 md:mt-16 md:flex-row md:items-end md:justify-between">
            <p data-rise className="t-body max-w-[40ch] text-pearl/85">{c.text}</p>
            <div data-rise data-delay="0.1" className="flex flex-col items-start gap-4 md:items-end">
              <a href={waLink()} target="_blank" rel="noopener" className="btn btn-pearl !h-[62px] !px-7 !text-[16px]">
                <WhatsAppGlyph />{c.cta}<Arrow />
              </a>
              <p className="t-label text-pearl/70"><Dato text={c.hours} /></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
