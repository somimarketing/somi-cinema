"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site.config";
import { ScrollTrigger } from "@/lib/gsap";

/** Sellos de ruta: se marcan al pasar por cada parada, con el odómetro acumulado. */
const kmAt = site.legs.reduce<number[]>((acc, l) => [...acc, acc[acc.length - 1] + (parseInt(l.km, 10) || 0)], [0]);

export default function Passport() {
  const [active, setActive] = useState(-1);
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    const t = setTimeout(() => {
      site.stops.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (!el) return;
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 60%",
            onEnter: () => setActive(i),
            onEnterBack: () => setActive(i),
            onLeaveBack: () => setActive(i - 1),
          }),
        );
      });
      const first = document.getElementById(site.stops[0].id);
      const plan = document.getElementById("itinerarios");
      if (first) {
        triggers.push(
          ScrollTrigger.create({
            trigger: first,
            start: "top 80%",
            endTrigger: plan ?? first,
            end: "top 60%",
            onToggle: (self) => setShow(self.isActive),
          }),
        );
      }
    }, 300);
    return () => { clearTimeout(t); triggers.forEach((x) => x.kill()); };
  }, []);

  const km = active >= 0 ? kmAt[active] : 0;
  // Riel fijo en el margen derecho: vive dentro del gutter y nunca cruza los títulos.
  return (
    <div
      ref={ref}
      aria-hidden
      style={{ background: "rgba(28, 28, 26, 0.96)" }}
      className={`hidden md:flex fixed right-[10px] top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3 text-caliche px-1.5 py-3 rounded-full transition-opacity duration-700 ${show ? "opacity-100" : "opacity-0 pointer-events-none"}`}
    >
      <span className="label [writing-mode:vertical-rl] rotate-180 text-caliche tracking-[0.18em]">Sellos de ruta</span>
      <ol className="flex flex-col gap-1.5">
        {site.stops.map((s, i) => (
          <li
            key={s.id}
            title={s.name}
            className={`size-[24px] rounded-full border text-[10px] leading-none grid place-items-center font-semibold transition-all duration-500 ${i <= active ? "bg-caliche text-ink border-caliche" : "border-caliche/40 text-caliche"}`}
          >
            {s.name.charAt(0)}
          </li>
        ))}
      </ol>
      <span className="num text-[12px] font-medium leading-none">{String(km).padStart(3, "0")}</span>
      <span className="label text-[9px] text-caliche -mt-2">km</span>
    </div>
  );
}
