"use client";
import { useEffect, useRef } from "react";
import { site } from "@/content/site.config";
import { map, stopPts, hopEase, clamp01, lerpBox, boxAround, fitBox, toScreen, routeBoxFromPaths, type Box } from "@/lib/map";
import { MapBase } from "@/components/map-svg";
import { StopHero, type Tone } from "@/components/chapter";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Transición entre paradas: la parada anterior se encoge hasta su punto en el mapa,
 * la ruta avanza el tramo y la cámara entra a la siguiente parada, que se abre
 * desde su punto hasta llenar la pantalla. Curva: cubic-bezier(0.65, 0, 0.35, 1).
 */
export default function Hop({ from, to, tone, id }: { from: number | null; to: number; tone: Tone; id?: string }) {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const stops = site.stops;
  const legIndex = from === null ? -1 : from; // tramo from → from+1
  const leg = legIndex >= 0 ? site.legs[legIndex] : null;


  useEffect(() => {
    const el = root.current!;
    const s = svg.current!;
    const paths = Array.from(s.querySelectorAll<SVGPathElement>("[data-leg]"));
    const lens = paths.map((p) => p.getTotalLength());
    paths.forEach((p, i) => (p.style.strokeDasharray = `${lens[i]} ${lens[i]}`));
    const car = s.querySelector<SVGGElement>("[data-car]")!;
    const kmEl = el.querySelector<HTMLElement>("[data-km]");
    const toLayer = el.querySelector<HTMLElement>("[data-to]")!;
    const info = el.querySelector<HTMLElement>("[data-info]")!;
    const heroLines = Array.from(toLayer.querySelectorAll<HTMLElement>("[data-line]"));
    const heroMeta = Array.from(toLayer.querySelectorAll<HTMLElement>("[data-hero-meta]"));
    const marks = Array.from(el.querySelectorAll<HTMLElement>("[data-mark]"));
    const B = stopPts[to];
    const A = from === null ? null : stopPts[from];
    const routeBox = routeBoxFromPaths(paths);
    const legBox = (i: number): Box => {
      const b = paths[i].getBBox();
      const pad = Math.max(b.width, b.height) * 0.45 + 70;
      return [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2];
    };

    const legKm = leg ? parseInt(leg.km, 10) || 0 : 0;
    const render = (p: number) => {
      const W = el.clientWidth, H = window.innerHeight;
      const R = Math.hypot(W, H);
      const fit = (b: Box) => fitBox(b, W, H);
      let cam: Box;
      // El tramo activo crece sólo durante el salto (≈70% del recorrido), con curva in-out.
      const drawn = legIndex >= 0 ? hopEase(clamp01((p - 0.04) / 0.7)) : 0;
      if (A && legIndex >= 0) {
        const tCam1 = hopEase(clamp01(p / 0.22));
        const tCam2 = hopEase(clamp01((p - 0.7) / 0.3));
        cam = lerpBox(lerpBox(fit(boxAround(A[0], A[1], 110)), fit(legBox(legIndex)), tCam1), fit(boxAround(B[0], B[1], 90)), tCam2);
      } else {
        const tCam = hopEase(clamp01(p / 0.66));
        const tCam2 = hopEase(clamp01((p - 0.66) / 0.34));
        cam = lerpBox(lerpBox(fit(routeBox), fit(boxAround(B[0], B[1], 260)), tCam), fit(boxAround(B[0], B[1], 90)), tCam2);
      }
      s.setAttribute("viewBox", cam.join(" "));
      const [, , k] = toScreen(cam, W, H, 0, 0);
      const sw = (W < 900 ? 3.5 : 4.5) / k;
      let tip = B;
      paths.forEach((pa, j) => {
        pa.style.strokeWidth = `${sw}`;
        const v = legIndex < 0 ? 0 : j < legIndex ? 1 : j === legIndex ? drawn : 0;
        pa.style.strokeDashoffset = `${lens[j] * (1 - v)}`;
        if (j === legIndex) {
          const pt = pa.getPointAtLength(lens[j] * drawn);
          tip = [pt.x, pt.y];
        }
      });
      car.setAttribute("transform", `translate(${tip[0]} ${tip[1]}) scale(${1 / k})`);
      car.style.opacity = legIndex < 0 ? "0" : "1";

      // Llegada: la siguiente parada se abre en círculo desde su punto
      const c = hopEase(clamp01((p - 0.76) / 0.24));
      const [bx, by] = toScreen(cam, W, H, B[0], B[1]);
      toLayer.style.clipPath = `circle(${c * R}px at ${bx}px ${by}px)`;
      toLayer.style.visibility = c <= 0 ? "hidden" : "visible";
      // Título de la parada: entra al final, cuando la foto ya llenó la pantalla
      const tt = hopEase(clamp01((p - 0.88) / 0.11));
      heroLines.filter((l) => l.offsetParent !== null).forEach((l, i) => { const ti = clamp01(tt * 1.25 - i * 0.25); l.style.transform = `translateY(${(1 - ti) * 110}%)`; });
      heroMeta.forEach((m) => { m.style.opacity = `${tt}`; });
      // Nombre de la siguiente parada, grande abajo a la izquierda, con el contador de km
      const io = clamp01((p - 0.06) / 0.12) * (1 - clamp01((p - 0.74) / 0.06));
      info.style.opacity = `${io}`;
      info.style.transform = `translateY(${(1 - io) * 24}px)`;
      if (kmEl) kmEl.textContent = String(Math.round(legKm * drawn));
      // Marcadores
      marks.forEach((m) => {
        const i = Number(m.dataset.i);
        const [x, y] = toScreen(cam, W, H, stopPts[i][0], stopPts[i][1]);
        m.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        const on = legIndex < 0 || i <= legIndex || (i === to && drawn > 0.02);
        m.style.opacity = on ? "1" : "0";
      });
    };

    const state = { p: 0 };
    render(0);
    if (prefersReducedMotion()) { render(1); return; }
    const tw = gsap.to(state, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.5 },
      onUpdate: () => render(state.p),
    });
    const onR = () => render(state.p);
    window.addEventListener("resize", onR);
    return () => { tw.scrollTrigger?.kill(); tw.kill(); window.removeEventListener("resize", onR); };
  }, [from, to, legIndex, leg]);

  return (
    <section id={id} ref={root} className="relative h-[260vh] bg-cortes-deep text-caliche" aria-label={leg ? `Tramo ${leg.from} a ${leg.to}` : `Llegada a ${stops[to].name}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <svg ref={svg} viewBox={map.viewBox} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full" aria-hidden>
          <MapBase id={`hop${to}`} />
          {map.legs.map((l, i) => (
            <path key={i} data-leg d={l.d} fill="none" stroke="var(--ocotillo)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          <g data-car>
            <circle r="9" fill="var(--ocotillo)" opacity="0.28" />
            <circle r="5.5" fill="var(--ink)" stroke="var(--caliche)" strokeWidth="2.4" />
          </g>
        </svg>
        <div className="absolute inset-0 pointer-events-none">
          {stops.map((st, i) => (
            <div key={st.id} data-mark data-i={i} className="absolute left-0 top-0 transition-opacity duration-500" style={{ opacity: 0 }}>
              <span className="absolute -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-ink border-2 border-caliche" />
              <span className={`absolute -translate-y-1/2 whitespace-nowrap ${st.labelSide === "left" ? "right-3 text-right text-caliche bg-cortes-deep/85 px-1.5 py-0.5" : "left-3.5 text-ink"}`}>
                <span className="display text-[17px] md:text-[20px] [word-spacing:0.1em]">{st.name}</span>
              </span>
            </div>
          ))}
        </div>
        {/* Panel sólido abajo a la izquierda: nombre de la siguiente parada y contador de km */}
        <div data-info className="absolute left-[var(--gutter)] bottom-[var(--gutter)] max-w-[calc(100vw-2*var(--gutter))] opacity-0 pointer-events-none px-5 py-5 md:px-8 md:py-7 text-caliche" style={{ background: "rgba(28, 28, 26, 0.96)" }}>
          <div className="label num border-b border-caliche/25 pb-3">
            {leg ? <>Tramo {String(legIndex + 1).padStart(2, "0")} de {String(site.legs.length).padStart(2, "0")} · desde {leg.from}</> : site.map.start}
          </div>
          <div className="display text-[clamp(48px,7.4vw,124px)] leading-[0.9] mt-4">{stops[to].name}</div>
          {leg && (
            <div className="mt-4 flex items-baseline gap-3">
              <span className="display num text-[clamp(30px,3vw,44px)] leading-none text-ocotillo-glow"><span data-km>0</span></span>
              <span className="label">de {leg.km} · {leg.time}</span>
            </div>
          )}
        </div>
        <div data-to className="absolute inset-0" style={{ visibility: "hidden" }}>
          <StopHero stop={stops[to]} tone={tone} total={stops.length} />
        </div>
      </div>
    </section>
  );
}
