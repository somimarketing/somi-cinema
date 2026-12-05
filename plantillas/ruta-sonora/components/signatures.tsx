"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Signature, Stop } from "@/content/site.config";
import { map, project, stopPts } from "@/lib/map";
import { MapBase } from "@/components/map-svg";
import { maskLines } from "@/lib/rich";
import { site } from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function SignatureMoment({ stop }: { stop: Stop }) {
  const sig = stop.signature;
  if (!sig) return null;
  switch (sig.kind) {
    case "horizontal": return <HorizontalShore sig={sig} stop={stop} />;
    case "sunset": return <SunsetShift sig={sig} />;
    case "clock": return <PortClock sig={sig} />;
    case "arcade": return <Arcade sig={sig} />;
  }
}

/* ---------- Bahía de Kino: scroll horizontal fijado, lancha e isla ---------- */
function HorizontalShore({ sig, stop }: { sig: Extract<Signature, { kind: "horizontal" }>; stop: Stop }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = root.current!, t = track.current!;
    const mm = gsap.matchMedia();
    // Escritorio: tira horizontal fijada. En móvil la sección es vertical con la foto fija arriba.
    mm.add("(min-width: 768px)", () => {
      const dist = () => t.scrollWidth - window.innerWidth;
      const tw = gsap.to(t, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist() * 1.1}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
      t.querySelectorAll<HTMLElement>("[data-drift]").forEach((d) => {
        gsap.fromTo(d, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: d.parentElement, containerAnimation: tw, start: "left right", end: "right left", scrub: true } });
      });
      gsap.fromTo(t.querySelector("[data-isla]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: t.querySelector("[data-isla-panel]"), containerAnimation: tw, start: "left 80%", end: "center center", scrub: true } });
    });
    mm.add("(max-width: 767px)", () => {
      const m = el.querySelector<HTMLElement>("[data-mobile]")!;
      gsap.fromTo(m.querySelector("[data-drift-m]"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: m, start: "top top", end: "bottom bottom", scrub: true } });
      gsap.fromTo(m.querySelector("[data-isla]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: m.querySelector("[data-isla-panel]"), start: "top 85%", end: "center 60%", scrub: true } });
    });
    return () => mm.revert();
  }, []);

  // Recorte real del mapa alrededor de Kino y la Isla Tiburón
  const kino = stopPts[site.stops.findIndex((x) => x.id === stop.id)];
  const chueca = project(29.015, -112.16);
  const isla = map.tiburon.center;
  const islaR = map.tiburon.r;
  const vb = `${kino[0] - 170} ${kino[1] - 125} 250 192`;
  const islaMap = (mid: string) => (
    <svg viewBox={vb} className="absolute inset-0 w-full h-full" aria-label={sig.mapCaption}>
      <MapBase id={mid} />
      <circle cx={kino[0]} cy={kino[1]} r="3.2" fill="var(--ocotillo)" />
      <circle cx={chueca[0]} cy={chueca[1]} r="2.4" fill="var(--ink)" />
      <circle data-isla cx={isla[0]} cy={isla[1]} r={islaR} fill="none" stroke="var(--ocotillo)" strokeWidth="1" pathLength={1} strokeDasharray="1" vectorEffect="non-scaling-stroke" />
      <text x={kino[0] + 6} y={kino[1] + 3} fontSize="8" fill="var(--ink)" style={{ fontFamily: "var(--font-display)" }}>{stop.name}</text>
      <text x={chueca[0] + 5} y={chueca[1] + 3} fontSize="6.5" fill="var(--ink)" style={{ fontFamily: "var(--font-text)" }}>Punta Chueca</text>
      <text x={isla[0]} y={isla[1] + islaR + 11} textAnchor="middle" fontSize="7" fill="var(--caliche)" style={{ fontFamily: "var(--font-text)", letterSpacing: "0.12em" }}>ISLA TIBURÓN</text>
    </svg>
  );
  return (
    <section ref={root} className="relative bg-cortes text-caliche md:overflow-hidden" aria-label={sig.label}>
      {/* Escritorio: tira horizontal */}
      <div ref={track} className="hidden md:flex items-center gap-[4vw] h-[100svh] pl-[var(--gutter)] pr-[12vw] w-max">
        <div className="shrink-0 w-[38vw]">
          <div className="label text-caliche/70 mb-6">{sig.label}</div>
          <p className="display text-[clamp(36px,4.4vw,72px)] leading-[0.96]">{sig.statement}</p>
        </div>
        <figure className="shrink-0 w-[30vw]">
          <div className="relative overflow-hidden aspect-[2/3]">
            <div data-drift className="absolute inset-y-0 -inset-x-[10%]">
              <Image src={sig.image.src} alt={sig.image.alt} fill sizes="30vw" className="object-cover" />
            </div>
          </div>
          <figcaption className="mt-3 text-[13px] text-caliche/75">{sig.image.alt}</figcaption>
        </figure>
        <figure data-isla-panel className="shrink-0 w-[52vw]">
          <div className="relative aspect-[13/10] overflow-hidden">{islaMap("kino-d")}</div>
          <figcaption className="mt-3 text-[13px] text-caliche/75">{sig.mapCaption} Contorno: Natural Earth.</figcaption>
        </figure>
      </div>

      {/* Móvil: la foto se queda fija arriba y el texto corre debajo, con las tres paradas como tarjetas */}
      <div data-mobile className="md:hidden relative">
        <figure className="sticky top-0 z-10 m-0 bg-cortes pt-[60px] px-[var(--gutter)]">
          <div className="relative h-[36svh] overflow-hidden">
            <div data-drift-m className="absolute -inset-y-[8%] inset-x-0">
              <Image src={sig.image.src} alt={sig.image.alt} fill sizes="100vw" className="object-cover" />
            </div>
          </div>
          <figcaption className="border-b border-caliche/25 py-2.5 text-[12px] leading-snug text-caliche">{sig.image.alt}</figcaption>
        </figure>
        <div className="relative z-0 wrap pt-8 pb-16">
          <div className="label text-caliche/75 mb-4">{sig.label}</div>
          <p className="display text-[32px] leading-[1] max-w-[34ch]">{sig.statement}</p>
          <p className="mt-8 text-[17px] leading-[1.55] text-caliche/85 max-w-[34ch]">{stop.body}</p>
        </div>
        <ol className="relative z-0 flex gap-3 overflow-x-auto snap-x snap-mandatory px-[var(--gutter)] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={`Qué hacer en ${stop.name}`}>
          {stop.musts.map((m, i) => (
            <li key={m.title} className="snap-start shrink-0 w-[78vw] max-w-[320px] border border-caliche/25 p-5 flex flex-col justify-between min-h-[190px]" style={{ background: "rgba(20,16,12,0.22)" }}>
              <span className="label num text-caliche/75">{String(i + 1).padStart(2, "0")} de {String(stop.musts.length).padStart(2, "0")}</span>
              <span>
                <span className="display block text-[24px] leading-[1.05] tracking-[-0.02em] max-w-[34ch]">{m.title}</span>
                <span className="block mt-2 text-[16px] leading-[1.5] text-caliche/85 max-w-[34ch]">{m.text}</span>
              </span>
            </li>
          ))}
          <li className="shrink-0 w-2" aria-hidden />
        </ol>
        <p className="wrap label text-caliche/75 pb-10">Desliza para ver las tres →</p>
        <figure data-isla-panel className="relative z-0 wrap pb-16">
          <div className="relative aspect-[13/10] overflow-hidden">{islaMap("kino-m")}</div>
          <figcaption className="mt-3 text-[13px] text-caliche/80 max-w-[34ch]">{sig.mapCaption} Contorno: Natural Earth.</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------- San Carlos: el Tetakawi se enciende con el scroll ---------- */
function SunsetShift({ sig }: { sig: Extract<Signature, { kind: "sunset" }> }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) { gsap.set("[data-warm]", { opacity: 1 }); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
      tl.fromTo("[data-warm]", { opacity: 0 }, { opacity: 1, ease: "none" }, 0)
        .fromTo("[data-glow]", { opacity: 0 }, { opacity: 0.55, ease: "none" }, 0.25)
        .fromTo("[data-img]", { scale: 1.12 }, { scale: 1, ease: "none" }, 0)
        .fromTo("[data-sun]", { top: "18%" }, { top: "62%", ease: "none" }, 0)
        .fromTo("[data-line]", { yPercent: 105 }, { yPercent: 0, stagger: 0.1, ease: "power2.out", duration: 0.25 }, 0.35);
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className="relative h-[260vh] bg-ink" aria-label={sig.label}>
      <div className="sticky top-0 h-[100svh] overflow-hidden text-caliche">
        <div data-img className="absolute inset-0">
          <Image src={sig.image.src} alt={sig.image.alt} fill sizes="100vw" className="object-cover" style={{ filter: "saturate(0.15) brightness(0.62) contrast(1.05) hue-rotate(-12deg)" }} />
          <div data-warm className="absolute inset-0">
            <Image src={sig.image.src} alt="" fill sizes="100vw" className="object-cover" style={{ filter: "saturate(1.25) contrast(1.05)" }} />
          </div>
          <div data-glow className="absolute inset-0 mix-blend-soft-light" style={{ background: "linear-gradient(180deg, #ff7a3d 0%, #c8482a 45%, transparent 75%)" }} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/30" />
        <div className="absolute right-[var(--gutter)] top-[14%] bottom-[30%] w-px bg-caliche/30 hidden md:block" aria-hidden>
          <span data-sun className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 size-4 rounded-full bg-[#ffb07a] shadow-[0_0_24px_6px_rgba(255,140,80,0.6)]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 wrap pb-[12vh]">
          <div className="label text-caliche legible mb-5">{sig.label}</div>
          <h3 className="display text-[clamp(44px,7.5vw,128px)] leading-[0.9]">{maskLines(sig.line)}</h3>
        </div>
      </div>
    </section>
  );
}

/* ---------- Guaymas: un reloj de madrugada ---------- */
function PortClock({ sig }: { sig: Extract<Signature, { kind: "clock" }> }) {
  const root = useRef<HTMLElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current!;
    const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    const a = toMin(sig.from), b = toMin(sig.to);
    const lines = Array.from(el.querySelectorAll<HTMLElement>("[data-moment]"));
    const hand = el.querySelector<HTMLElement>("[data-hand]")!;
    const ctx = gsap.context(() => {
      const st = { p: 0 };
      const render = () => {
        const m = Math.round(a + (b - a) * st.p);
        if (clock.current) clock.current.textContent = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
        hand.style.transform = `rotate(${(m / 60) * 30}deg)`;
        const idx = Math.min(lines.length - 1, Math.floor(st.p * lines.length * 0.999));
        lines.forEach((l, i) => { l.style.opacity = i === idx ? "1" : "0"; l.style.transform = `translateY(${i === idx ? 0 : i < idx ? -14 : 14}px)`; });
      };
      render();
      if (prefersReducedMotion()) { st.p = 1; render(); gsap.set("[data-night]", { opacity: 0 }); return; }
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 }, onUpdate: render })
        .to(st, { p: 1, ease: "none" }, 0)
        .fromTo("[data-night]", { opacity: 0.9 }, { opacity: 0, ease: "power1.in" }, 0)
        .fromTo("[data-dawn]", { opacity: 0 }, { opacity: 0.5, ease: "none" }, 0.3)
        .fromTo("[data-img]", { filter: "saturate(0.3) brightness(0.5)" }, { filter: "saturate(1) brightness(1)", ease: "none" }, 0);
    }, el);
    return () => ctx.revert();
  }, [sig.from, sig.to]);
  return (
    <section ref={root} className="relative h-[300vh] bg-ink" aria-label={sig.label}>
      <div className="sticky top-0 h-[100svh] overflow-hidden text-caliche">
        <div data-img className="absolute inset-0">
          <Image src={sig.image.src} alt={sig.image.alt} fill sizes="100vw" className="object-cover" />
        </div>
        <div data-night className="absolute inset-0" style={{ background: "linear-gradient(180deg, #050b14 0%, #0d1f33 60%, #1a2b3c 100%)" }} />
        <div data-dawn className="absolute inset-0 mix-blend-soft-light" style={{ background: "linear-gradient(0deg, #ffb46b 0%, transparent 60%)" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-ink/55" />
        <div className="relative h-full wrap flex flex-col justify-between pt-28 pb-[10vh]">
          <div className="flex items-center gap-5">
            <span className="relative size-14 rounded-full border border-caliche/60" aria-hidden>
              <span data-hand className="absolute left-1/2 bottom-1/2 h-[42%] w-[2px] -ml-px bg-ocotillo origin-bottom" />
              <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-caliche" />
            </span>
            <span className="label text-caliche bg-ink px-2.5 py-1.5">{sig.label}</span>
          </div>
          <div>
            <div className="display num text-[clamp(96px,22vw,360px)] leading-[0.8] tracking-[-0.05em]"><span ref={clock}>{sig.from}</span></div>
            <div className="relative h-[2.6em] mt-6 text-[clamp(20px,2.2vw,32px)] display font-normal">
              {sig.moments.map((m, i) => (
                <p key={i} data-moment className="absolute inset-x-0 top-0 transition-all duration-500 legible" style={{ opacity: i === 0 ? 1 : 0 }}><span className="bg-ink px-2 py-0.5 [box-decoration-break:clone]">{m}</span></p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Álamos: los portales se abren ---------- */
function Arcade({ sig }: { sig: Extract<Signature, { kind: "arcade" }> }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      // Con movimiento reducido se queda el primer cuadro: el muro con los arcos y el texto sobre la cantera.
      // (Antes se ocultaba el muro y la etiqueta quedaba sobre la foto, a 3.3:1.)
      if (prefersReducedMotion()) return;
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .fromTo("[data-wall]", { scale: 1 }, { scale: 16, ease: "power2.in", transformOrigin: "50% 58%" }, 0)
        .fromTo("[data-copy]", { opacity: 1, y: 0 }, { opacity: 0, y: -30, ease: "none", duration: 0.25 }, 0)
        .fromTo("[data-photo]", { scale: 1.25 }, { scale: 1, ease: "none" }, 0)
        .fromTo("[data-end]", { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.2 }, 0.8);
    }, el);
    return () => ctx.revert();
  }, []);
  // Arcada: 5 arcos de medio punto recortados en un muro de cantera
  const arches = [-2, -1, 0, 1, 2].map((k) => {
    const w = 120, h = 230, gap = 48, cx = 500 + k * (w + gap), top = 230, r = w / 2;
    const x0 = cx - r, x1 = cx + r, yb = top + h;
    return `M${x0} ${yb} L${x0} ${top + r} A${r} ${r} 0 0 1 ${x1} ${top + r} L${x1} ${yb} Z`;
  });
  const wall = `M-2000 -2000 H3000 V3000 H-2000 Z ${arches.join(" ")}`;
  return (
    <section ref={root} className="relative h-[260vh] bg-caliche" aria-label={sig.label}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div data-photo className="absolute inset-0">
          <Image src={sig.image.src} alt={sig.image.alt} fill sizes="100vw" className="object-cover" />
        </div>
        <svg data-wall viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden>
          <path d={wall} fill="var(--caliche)" fillRule="evenodd" />
          <path d={wall} fill="url(#relieve-arc)" fillRule="evenodd" opacity="0.25" />
          <defs>
            <pattern id="relieve-arc" patternUnits="userSpaceOnUse" width="300" height="300">
              <image href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/relieve.webp`} width="300" height="300" />
            </pattern>
          </defs>
          <line x1="-2000" x2="3000" y1="460" y2="460" stroke="var(--ink)" strokeOpacity="0.15" />
        </svg>
        <div data-copy className="absolute inset-x-0 top-[12%] text-center wrap text-ink">
          <div className="label text-ink/80 mb-4">{sig.label}</div>
          <h3 className="display text-[clamp(36px,5vw,84px)] leading-[0.95]">{maskLines(sig.line)}</h3>
        </div>
        <div data-end className="absolute inset-x-0 bottom-0 wrap pb-[6vh] text-caliche" style={{ opacity: 0 }}>
          <p className="inline-block text-[13px] text-caliche bg-ink px-3 py-2">{sig.image.alt}</p>
        </div>
      </div>
    </section>
  );
}

