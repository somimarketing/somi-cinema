"use client";
import { useEffect, useRef } from "react";
import { site, images, pageUrl } from "@/content/site.config";
import { map, stopPts } from "@/lib/map";
import { MapBase } from "@/components/map-svg";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** El sitio termina con la ruta completa trazada. */
export default function Footer() {
  const b = site.brand;
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>("[data-leg]");
      const lens = paths.map((p) => p.getTotalLength());
      paths.forEach((p, i) => { p.style.strokeDasharray = `${lens[i]}`; p.style.strokeDashoffset = prefersReducedMotion() ? "0" : `${lens[i]}`; });
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-route]", start: "top 75%", end: "bottom 70%", scrub: 0.6 } });
      paths.forEach((p) => tl.to(p, { strokeDashoffset: 0, ease: "none" }));
      // El origen va en los dos estados y sin smoothOrigin: si no, GSAP compensa el cambio de origen con una
      // traslación que se queda al terminar y los puntos acaban fuera de la ruta (Kino sobre la Isla Tiburón).
      tl.fromTo("[data-pin]", { opacity: 0, scale: 0, transformOrigin: "center" }, { opacity: 1, scale: 1, stagger: 0.1, duration: 0.3, transformOrigin: "center", smoothOrigin: false }, 0);
    }, el);
    return () => ctx.revert();
  }, []);
  const vb = "360 470 520 400";
  return (
    <footer ref={root} className="bg-ink text-caliche">
      <div className="wrap pt-[14vh]">
        <p className="serif italic text-[clamp(36px,5vw,84px)] leading-[1.05] max-w-[18ch]">{site.footer.closing}</p>
      </div>
      <div data-route className="relative mt-[8vh] mx-[var(--gutter)] aspect-[4/3] md:aspect-[27/14] overflow-hidden">
        <svg viewBox={vb} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full" aria-label="La ruta completa sobre el mapa de Sonora">
          <MapBase id="footer" />
          {map.legs.map((l, i) => (
            <path key={i} data-leg d={l.d} fill="none" stroke="var(--ocotillo)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {site.stops.map((s, i) => {
            // Las etiquetas claras van sobre el mar; un contorno oscuro las deja leer si cruzan tierra (Kino pasa sobre la Isla Tiburón).
            const light = s.labelSide === "left";
            // La tarjeta de la ruta tapa la esquina inferior derecha: la última parada lleva su etiqueta a la izquierda.
            const left = light || i === site.stops.length - 1;
            return (
              <g key={s.id} data-pin>
                <circle cx={stopPts[i][0]} cy={stopPts[i][1]} r="4" fill="var(--ink)" stroke="var(--caliche)" strokeWidth="1.6" />
                <text x={stopPts[i][0] + (left ? -8 : 8)} y={stopPts[i][1] + 4} textAnchor={left ? "end" : "start"} fontSize="12" fill={light ? "var(--caliche)" : "var(--ink)"} {...(light ? { stroke: "var(--cortes-deep)", strokeWidth: 3, strokeLinejoin: "round" as const, paintOrder: "stroke" } : {})} style={{ fontFamily: "var(--font-display)", wordSpacing: "0.1em" }}>{s.name}</text>
              </g>
            );
          })}
        </svg>
        <div className="absolute right-0 bottom-0 px-5 py-4 md:px-7 md:py-5" style={{ background: "rgba(28, 28, 26, 0.96)" }}>
          <div className="label text-caliche/70">{site.brand.name}</div>
          <div className="display text-[clamp(26px,2.6vw,40px)] leading-none mt-2">{site.legsTotal.km}</div>
          <div className="text-[13px] text-caliche/75 mt-1">{site.legsTotal.time}</div>
        </div>
      </div>
      <div className="wrap pb-10">
        <div className="mt-10 grid md:grid-cols-12 gap-8 text-[15px] text-caliche/75 border-t border-caliche/15 pt-8">
          <div className="md:col-span-4">
            <p className="text-caliche/90">{site.footer.line}</p>
            <p className="mt-2">{b.operator}</p>
          </div>
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <a className="link-u self-start" href={`mailto:${b.email}`}>{b.email}</a>
            {/* Una cuenta de ejemplo no enlaza a ningún lado: se muestra como texto, sin "#". */}
            {b.instagram.includes("ejemplo") ? (
              <span className="self-start">Instagram @{b.instagram}</span>
            ) : (
              <a className="link-u self-start" href={`https://instagram.com/${b.instagram}`}>Instagram @{b.instagram}</a>
            )}
            <a className="link-u self-start" href={pageUrl(b.privacyUrl)}>Aviso de privacidad</a>
          </div>
          <details className="md:col-span-5">
            <summary className="cursor-pointer select-none">Créditos de fotos y mapa</summary>
            <ul className="mt-3 space-y-1 text-[12px] text-caliche/70">
              {Object.values(images).map((im) => <li key={im.src}>{im.credit}</li>)}
              <li>{site.map.attribution} Distancias: OSRM.</li>
            </ul>
          </details>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-4 text-[12px] text-caliche/70">
          <span>{site.footer.legal}</span>
          <span>{site.footer.credit}</span>
        </div>
      </div>
    </footer>
  );
}
