"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site.config";
import map from "@/content/sonora-map.json";
import { rich } from "@/lib/rich";
import { Terrain } from "@/components/map-svg";
import { MOBILE_PAN_E } from "@/lib/map";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type Box = [number, number, number, number];
const VB = map.viewBox.split(" ").map(Number) as Box;
const stopPts = site.stops.map((s) => (map.points as Record<string, number[]>)[s.mapPoint]);
const legKm = site.legs.map((l) => parseInt(l.km, 10) || 0);
const cum = legKm.reduce<number[]>((a, k) => [...a, a[a.length - 1] + k], [0]);

// Cuadrícula de grados reales (misma proyección que el JSON)
const [bx0, , , by1] = map.bbox;
const kx = Math.cos((map.lat0 * Math.PI) / 180) * map.scale;
const lonX = (lon: number) => (lon - bx0) * kx;
const latY = (lat: number) => (by1 - lat) * map.scale;
const lons = [-115, -114, -113, -112, -111, -110, -109, -108];
const lats = [26, 27, 28, 29, 30, 31, 32];

const INTRO = 0.1;
const OUTRO = 0.12;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const lerpBox = (a: Box, b: Box, t: number): Box => a.map((v, i) => v + (b[i] - v) * t) as Box;

export default function RouteMap() {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const odo = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(-1); // -1 intro, 0..n-1 tramos, n final
  const [sheet, setSheet] = useState(false); // hoja inferior en móvil
  const n = site.legs.length;

  useEffect(() => {
    const s = svg.current!;
    const el = root.current!;
    const paths = Array.from(s.querySelectorAll<SVGPathElement>("[data-leg]"));
    const lens = paths.map((p) => p.getTotalLength());
    paths.forEach((p, i) => { p.style.strokeDasharray = `${lens[i]} ${lens[i]}`; p.style.strokeDashoffset = `${lens[i]}`; });
    const car = s.querySelector<SVGGElement>("[data-car]")!;
    const markers = Array.from(el.querySelectorAll<HTMLElement>("[data-marker]"));
    const geo = Array.from(el.querySelectorAll<HTMLElement>("[data-geo]"));

    // Cámaras: caja del tramo con margen, ajustada a la zona libre del panel.
    const legBox = (i: number): Box => {
      const b = paths[i].getBBox();
      const pad = Math.max(b.width, b.height) * 0.55 + 60;
      return [b.x - pad, b.y - pad, b.width + pad * 2, b.height + pad * 2];
    };
    const routeBox: Box = (() => {
      const bs = paths.map((p) => p.getBBox());
      const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
      const X = Math.max(...bs.map((b) => b.x + b.width)), Y = Math.max(...bs.map((b) => b.y + b.height));
      return [x - 110, y - 110, X - x + 220, Y - y + 220];
    })();
    const stateBox: Box = [VB[0] - 40, VB[1] - 30, VB[2] + 80, VB[3] + 60];

    /** Ajusta una caja al aspecto de la pantalla dejando libre la zona del panel. */
    const fit = (b: Box): Box => {
      const W = el.clientWidth, H = window.innerHeight;
      const desk = W >= 900;
      const freeW = desk ? W * 0.6 : W * 0.74, freeH = desk ? H : H * 0.8;
      const scale = Math.max(b[2] / freeW, b[3] / freeH);
      const w = W * scale, h = H * scale;
      const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
      const fx = desk ? (freeW / 2) * scale : w / 2 + (W < 600 ? MOBILE_PAN_E * scale : 0);
      const fy = desk ? h / 2 : (freeH / 2 + H * 0.03) * scale;
      return [cx - fx, cy - fy, w, h];
    };

    let lastStep = -2;
    const render = (p: number) => {
      // 1) Trazo
      const legSpan = (1 - INTRO - OUTRO) / n;
      let cam: Box;
      let curStep: number;
      let tip = { x: stopPts[0][0], y: stopPts[0][1] };
      let km = 0;
      if (p < INTRO) {
        curStep = -1;
        cam = lerpBox(fit(stateBox), fit(legBox(0)), smooth(clamp01((p - INTRO * 0.35) / (INTRO * 0.65))));
        paths.forEach((pa, i) => (pa.style.strokeDashoffset = `${lens[i]}`));
      } else if (p < 1 - OUTRO) {
        const q = (p - INTRO) / legSpan;
        const i = Math.min(n - 1, Math.floor(q));
        const t = clamp01(q - i);
        curStep = i;
        paths.forEach((pa, j) => (pa.style.strokeDashoffset = `${j < i ? 0 : j > i ? lens[j] : lens[j] * (1 - smooth(clamp01(t / 0.85)))}`));
        const drawn = lens[i] * smooth(clamp01(t / 0.85));
        const pt = paths[i].getPointAtLength(drawn);
        tip = { x: pt.x, y: pt.y };
        km = cum[i] + legKm[i] * smooth(clamp01(t / 0.85));
        const from = i === 0 ? fit(legBox(0)) : fit(legBox(i - 1));
        cam = lerpBox(from, fit(legBox(i)), smooth(clamp01(t / 0.3)));
      } else {
        curStep = n;
        paths.forEach((pa) => (pa.style.strokeDashoffset = "0"));
        const last = paths[n - 1].getPointAtLength(lens[n - 1]);
        tip = { x: last.x, y: last.y };
        km = cum[n];
        cam = lerpBox(fit(legBox(n - 1)), fit(routeBox), smooth(clamp01((p - (1 - OUTRO)) / (OUTRO * 0.7))));
      }
      s.setAttribute("viewBox", cam.join(" "));
      const W0 = el.clientWidth, H0 = window.innerHeight;
      const k = Math.min(W0 / cam[2], H0 / cam[3]); // px por unidad
      const sw = (W0 < 900 ? 3.5 : 4.5) / k;
      paths.forEach((pa) => (pa.style.strokeWidth = `${sw}`));
      car.setAttribute("transform", `translate(${tip.x} ${tip.y}) scale(${1 / k})`);
      if (odo.current) odo.current.textContent = String(Math.round(km)).padStart(3, "0");

      // 2) Marcadores HTML (tamaño constante en pantalla)
      const W = el.clientWidth, H = window.innerHeight;
      const sx = W / cam[2], sy = H / cam[3];
      const sc = Math.min(sx, sy);
      const ox = (W - cam[2] * sc) / 2, oy = (H - cam[3] * sc) / 2;
      const toScreen = (x: number, y: number) => [ox + (x - cam[0]) * sc, oy + (y - cam[1]) * sc];
      markers.forEach((m, i) => {
        const [x, y] = toScreen(stopPts[i][0], stopPts[i][1]);
        const reached = i === 0 ? true : curStep >= i || (curStep === i - 1 && km >= cum[i] - 0.5);
        const upcoming = !reached && curStep >= 0 && curStep === i - 1;
        m.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        m.dataset.on = reached ? "1" : upcoming ? "next" : "0";
        m.dataset.active = (curStep === i || (curStep === i - 1 && reached) || (curStep === -1 && i === 0)) ? "1" : "0";
      });
      geo.forEach((g) => {
        const [x, y] = toScreen(Number(g.dataset.x), Number(g.dataset.y));
        g.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      });
      if (curStep !== lastStep) { lastStep = curStep; setStep(curStep); }
    };

    const state = { p: 0 };
    render(0);
    if (prefersReducedMotion()) { render(1); return; }
    const tw = gsap.to(state, {
      p: 1,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
      onUpdate: () => render(state.p),
    });
    const onR = () => render(state.p);
    window.addEventListener("resize", onR);
    ScrollTrigger.refresh();
    return () => { tw.scrollTrigger?.kill(); tw.kill(); window.removeEventListener("resize", onR); };
  }, [n]);

  return (
    <section id="mapa" ref={root} className="relative h-[560vh] bg-cortes-deep text-caliche">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <svg ref={svg} viewBox={map.viewBox} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full" aria-label="Mapa de Sonora con la ruta">
          <rect x="-3000" y="-3000" width="7000" height="7000" fill="var(--cortes-deep)" />
          <g stroke="var(--caliche)" strokeOpacity="0.07" strokeWidth="1" vectorEffect="non-scaling-stroke">
            {lons.map((l) => <line key={l} x1={lonX(l)} x2={lonX(l)} y1={-600} y2={1700} vectorEffect="non-scaling-stroke" />)}
            {lats.map((l) => <line key={l} y1={latY(l)} y2={latY(l)} x1={-900} x2={1900} vectorEffect="non-scaling-stroke" />)}
          </g>
          <path d={map.neighbors} fill="#2a2620" fillOpacity="0.55" stroke="var(--caliche)" strokeOpacity="0.12" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={map.sonora} fill="var(--caliche)" stroke="var(--caliche)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <Terrain id="mapa" />
          {map.legs.map((l, i) => (
            <path key={`u${i}`} d={l.d} fill="none" stroke="var(--ink)" strokeOpacity="0.28" strokeWidth="1.4" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          ))}
          {map.legs.map((l, i) => (
            <path key={i} data-leg d={l.d} fill="none" stroke="var(--ocotillo)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          <g data-car>
            <circle r="9" fill="var(--ocotillo)" opacity="0.28">
              <animate attributeName="r" values="7;16;7" dur="2.2s" repeatCount="indefinite" />
            </circle>
            <circle r="5.5" fill="var(--ink)" stroke="var(--caliche)" strokeWidth="2.4" />
          </g>
        </svg>

        {/* Capas HTML sobre el mapa */}
        <div className="absolute inset-0 pointer-events-none">
          {map.labels.map((l) => (
            <div key={l.text} data-geo data-x={l.at[0]} data-y={l.at[1]} className={`absolute left-0 top-0 whitespace-nowrap text-center ${l.kind === "state" ? "text-ink/35" : l.kind === "region" || l.kind === "island" ? "text-caliche/40" : "text-caliche/70"}`}>
              {l.kind === "sea" ? (
                <span className="label leading-tight block">{l.text}<span className="block normal-case tracking-normal text-[12px] opacity-80 mt-0.5">{"sub" in l ? l.sub : ""}</span></span>
              ) : l.kind === "state" ? (
                <span className="display text-[32px] md:text-[56px] tracking-[-0.04em]">{l.text}</span>
              ) : (
                <span className="label">{l.text}</span>
              )}
            </div>
          ))}
          {site.stops.map((s) => (
            <div key={s.id} data-marker className="group absolute left-0 top-0" data-on="0" data-active="0">
              <span className="absolute -translate-x-1/2 -translate-y-1/2 size-3 rounded-full bg-ink border-2 border-caliche scale-0 group-data-[on='next']:scale-75 group-data-[on='next']:bg-transparent group-data-[on='next']:border-dashed group-data-[on='1']:scale-100 transition-transform duration-500" />
              <span className={`absolute -translate-y-1/2 whitespace-nowrap opacity-0 group-data-[on='next']:opacity-70 group-data-[on='1']:opacity-100 transition-opacity duration-500 ${s.labelSide === "left" ? "right-3.5 text-right text-caliche" : "left-3.5 text-ink"}`}>
                <span className="label opacity-60 mr-2">{s.index}</span>
                <span className="display text-[17px] md:text-[20px] tracking-[-0.02em] [word-spacing:0.1em] group-data-[active='1']:text-ocotillo transition-colors">{s.name}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Panel */}
        <div className="absolute z-10 inset-x-0 bottom-0 md:inset-auto md:right-[var(--gutter)] md:top-1/2 md:-translate-y-1/2 md:w-[min(34vw,460px)]">
          <div
            data-open={sheet ? "1" : "0"}
            onClick={() => setSheet((v) => !v)}
            className="group/sheet relative text-caliche px-5 pt-4 pb-4 md:p-9 md:rounded-[3px] md:min-h-[440px] flex flex-col cursor-pointer md:cursor-auto"
            style={{ background: "rgba(28, 28, 26, 0.96)" }}
            role="button"
            aria-expanded={sheet}
            aria-label="Detalles del tramo"
          >
            <span className="md:hidden absolute top-1.5 left-1/2 -translate-x-1/2 h-1 w-9 rounded-full bg-caliche/25" aria-hidden />
            <div className="flex items-center justify-between label text-caliche/70 gap-3">
              <span className="hidden md:inline">{site.map.eyebrow}</span>
              <span className="md:hidden truncate normal-case tracking-normal text-[15px] font-medium text-caliche">
                {step < 0 ? site.map.start + ": " + site.stops[0].name : step < n ? `${site.legs[step].from} → ${site.legs[step].to}` : site.legsTotal.km}
              </span>
              <span className="num shrink-0">{step < 0 ? <span className="hidden md:inline">{site.map.start}</span> : step < n ? `Tramo ${step + 1} de ${n}` : "Ruta completa"}</span>
            </div>
            <div className="relative flex-1 mt-5 md:mt-8 hidden group-data-[open='1']/sheet:block md:block min-h-[180px] md:min-h-0">
              <Panel show={step < 0}>
                <h2 className="display text-[clamp(34px,4.2vw,60px)] leading-[0.92]">{rich(site.map.title)}</h2>
                <p className="mt-4 md:mt-6 text-[15px] md:text-[16px] leading-[1.5] text-caliche/75 max-w-[38ch]">{site.map.caption}</p>
              </Panel>
              {site.legs.map((l, i) => (
                <Panel key={i} show={step === i}>
                  <div className="display text-[clamp(30px,3.4vw,50px)] leading-[0.95]">
                    {l.from}
                    <span className="block text-ocotillo">→ {l.to}</span>
                  </div>
                  <dl className="mt-4 md:mt-8 grid grid-cols-2 gap-4 border-t border-caliche/15 pt-4 text-[16px]">
                    <div><dt className="label text-caliche/70 mb-1">Distancia</dt><dd>{l.km}</dd></div>
                    <div><dt className="label text-caliche/70 mb-1">Manejo</dt><dd>{l.time}</dd></div>
                    <div className="col-span-2"><dt className="label text-caliche/70 mb-1">Camino</dt><dd className="text-caliche/80">{l.road}</dd></div>
                  </dl>
                </Panel>
              ))}
              <Panel show={step >= n}>
                <div className="display text-[clamp(34px,4.2vw,60px)] leading-[0.92]">{site.legsTotal.km}</div>
                <p className="mt-3 text-caliche/70 text-[15px]">{site.legsTotal.time}</p>
                <p className="mt-6 text-[13px] text-caliche/70 hidden md:block">{site.map.attribution}</p>
              </Panel>
            </div>
            <div className="mt-2 md:mt-4 flex items-end justify-between md:border-t border-caliche/15 md:pt-4">
              <span className="label text-caliche/70">Odómetro <span className="md:hidden normal-case tracking-normal opacity-80">· {sheet ? "toca para cerrar" : "toca para ver el tramo"}</span></span>
              <span className="display num text-[26px] md:text-[44px] leading-none tracking-[-0.03em]"><span ref={odo}>000</span><span className="label ml-1.5 text-caliche/70">km aprox.</span></span>
            </div>
          </div>
        </div>
        <p className="absolute left-[var(--gutter)] bottom-4 text-[12px] text-caliche/70 hidden md:block">{site.map.attribution}</p>
      </div>
    </section>
  );
}

function Panel({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`absolute inset-0 transition-all duration-700 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}
      style={{ transitionTimingFunction: "var(--ease-out)" }}
      aria-hidden={!show}
    >
      {children}
    </div>
  );
}
