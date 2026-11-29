"use client";
import { useRef } from "react";
import site from "@/content/site.config";
import { Media, SplitHeadline } from "@/components/media";
import { helixAttr } from "@/lib/helix-pose";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";
import { MAP_VIEWBOX, blocks, dots, mainRoads, minorRoads, ringRoad } from "@/lib/map-art";

/** Sección negra: titular, imagen, columnas de distancia sobre la hélice oscura y mapa vectorial. */
export default function Location() {
  const root = useRef<HTMLElement>(null);
  const l = site.location;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-col]", {
          yPercent: 60, opacity: 0, ease: "power2.out", stagger: 0.12,
          scrollTrigger: { trigger: "[data-cols]", start: "top 95%", end: "top 45%", scrub: true },
        });
        const mapTl = gsap.timeline({
          scrollTrigger: { trigger: "[data-map]", start: "top top", end: "+=90%", scrub: true, pin: true },
        });
        mapTl
          .fromTo("[data-map-svg]", { scale: 1.18, rotate: -3 }, { scale: 1, rotate: 0, ease: "none" }, 0)
          .fromTo("[data-map-roads]", { opacity: 0.35 }, { opacity: 1, ease: "none" }, 0)
          .from("[data-map-label]", { opacity: 0, y: 10, stagger: 0.04, duration: 0.25 }, 0.05);
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id={l.id} data-nav="dark" className="relative z-10 text-paper">
      {/* Titular + imagen */}
      <div className="bg-night px-[var(--gutter)] pt-[14vh]">
        <SplitHeadline parts={l.headline} className="text-white/55" />
        <div className="mt-[10vh] grid grid-cols-1 gap-[var(--gutter)] pb-[var(--gutter)] md:grid-cols-12">
          <Media photo={l.image} className="h-[60svh] md:col-span-8 md:h-[78svh]" parallax={0.1} sizes="(min-width: 768px) 66vw, 100vw" />
          <div className="flex flex-col justify-between gap-8 md:col-span-4 md:pl-4">
            <p data-blur-in className="lead max-w-[28ch] text-white/85">{l.text}</p>
            <p className="label text-white/45">{l.label}</p>
          </div>
        </div>
      </div>

      {/* Hélice oscura + columnas */}
      <div className="relative flex min-h-[115svh] flex-col justify-end" {...helixAttr({ x: -2.2, y: 0.4, s: 1.15, rx: 0.9, rz: 0.9, dark: 1 })}>
        <div data-cols className="grid grid-cols-2 gap-[var(--gutter)] p-[var(--gutter)] md:grid-cols-4">
          {l.columns.map((c) => (
            <div key={c.label} data-col className="flex aspect-[4/5] flex-col justify-between rounded-[2px] bg-white/[0.07] p-3 backdrop-blur-[2px] md:aspect-[5/4]">
              <div>
                <p className="display text-[clamp(48px,6vw,120px)] leading-[0.85]">{c.value}</p>
                <p className="label mt-2 text-white/50">{c.unit}</p>
              </div>
              <p className="label self-end text-right">{c.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mapa */}
      <div data-map className="relative h-[100svh] overflow-hidden bg-night">
        <svg data-map-svg viewBox={MAP_VIEWBOX} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" role="img" aria-label={`Mapa ilustrativo de la ubicación de ${site.brand.name}`}>
          <g fill="#232323">
            {blocks.map((d) => <path key={d} d={d} />)}
          </g>
          <g data-map-roads fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1" vectorEffect="non-scaling-stroke">
            {minorRoads.map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
          </g>
          <g data-map-roads fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.4">
            {mainRoads.map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
            <path d={ringRoad} vectorEffect="non-scaling-stroke" />
          </g>
          <g fill="#fff" fillOpacity="0.7">
            {dots.map(([x, y]) => <rect key={`${x}-${y}`} x={x - 6} y={y - 3} width="12" height="6" rx="1" />)}
          </g>
        </svg>

        {l.map.labels.map((lb) => (
          <span key={lb.text} data-map-label className="label absolute -translate-x-1/2 text-white/45" style={{ left: `${lb.x}%`, top: `${lb.y}%` }}>
            {lb.text}
          </span>
        ))}

        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3">
          <span className="relative grid h-[54px] min-w-[84px] place-items-start border border-white bg-night px-2 pt-1">
            <span className="display text-[26px] leading-none">{l.map.pinLabel}</span>
            <span aria-hidden className="absolute inset-0 animate-ping border border-white/40 [animation-duration:2.4s]" />
          </span>
          <span className="label text-white">{l.map.pinNote}</span>
        </div>

        <p className="label absolute bottom-[var(--gutter)] right-[var(--gutter)] rounded-[2px] bg-white/10 px-3 py-2 text-white/70">{l.map.note}</p>
      </div>
    </section>
  );
}
