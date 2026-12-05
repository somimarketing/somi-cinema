"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site.config";
import { maskLines } from "@/lib/rich";
import { gsap } from "@/lib/gsap";

export default function Itineraries() {
  const it = site.itineraries;
  const [sel, setSel] = useState(it.plans.length - 1);
  const list = useRef<HTMLOListElement>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!list.current) return;
    gsap.fromTo(list.current.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.05 });
  }, [sel]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-line]", { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 70%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  const plan = it.plans[sel];
  return (
    <section id="itinerarios" ref={root} className="bg-caliche text-ink wrap pt-[18vh] pb-[14vh]">
      <div className="grid md:grid-cols-12 gap-6">
        <div className="md:col-span-3 label text-ink/70">{it.eyebrow}</div>
        <h2 className="md:col-span-9 display text-[clamp(48px,7vw,120px)] leading-[0.88]">{maskLines(it.title)}</h2>
      </div>

      <div className="mt-[10vh] grid md:grid-cols-12 gap-x-6 gap-y-10">
        <div className="md:col-span-4 flex md:flex-col gap-2 md:gap-0 overflow-x-auto no-scrollbar -mx-[var(--gutter)] px-[var(--gutter)] md:mx-0 md:px-0" role="tablist" aria-label="Itinerarios">
          {it.plans.map((p, i) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={sel === i}
              onClick={() => setSel(i)}
              className={`group shrink-0 text-left md:border-t border-ink/15 md:py-6 px-4 py-3 md:px-0 border md:border-x-0 md:border-b-0 transition-colors ${sel === i ? "text-ink border-ink md:border-ink/15" : "text-ink/70 hover:text-ink"}`}
            >
              <span className="flex items-baseline justify-between gap-6">
                <span className="display text-[22px] md:text-[36px] leading-none tracking-[-0.03em]">{p.name}</span>
                <span className="label num">{p.days}</span>
              </span>
              <span className="hidden md:block mt-2 text-[15px]">{p.summary}</span>
              <span className={`hidden md:block h-[2px] mt-5 bg-ocotillo origin-left transition-transform duration-700 ${sel === i ? "scale-x-100" : "scale-x-0"}`} style={{ transitionTimingFunction: "var(--ease-out)" }} />
            </button>
          ))}
          <p className="hidden md:block mt-8 text-[13px] text-ink/70 max-w-[34ch]">{it.note}</p>
        </div>
        <ol ref={list} key={plan.id} className="md:col-span-7 md:col-start-6 relative">
          {plan.steps.map((s, i) => (
            <li key={i} className="relative grid grid-cols-[5.5rem_1fr] md:grid-cols-[8rem_1fr] gap-4 py-6 border-t border-ink/15">
              <span className="label pt-2 text-ocotillo-ink">{s.day}</span>
              <span className="text-[18px] md:text-[22px] leading-[1.4] tracking-[-0.01em] max-w-[52ch]">{s.text}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Tabla de tramos */}
      <div className="mt-[16vh]">
        <div className="flex items-baseline justify-between border-b border-ink pb-4">
          <h3 className="display text-[clamp(30px,3.4vw,52px)] leading-none">Los tramos</h3>
          <span className="label text-ink/70">Aprox. sin tráfico ni paradas</span>
        </div>
        <ul className="text-[15px] md:text-[17px]">
          {site.legs.map((l, i) => (
            <li key={i} className="grid grid-cols-2 md:grid-cols-[1fr_12rem_12rem] gap-x-4 gap-y-1 py-5 border-b border-ink/15">
              <span className="col-span-2 md:col-span-1"><span className="label text-ink/70 mr-4 num">0{i + 1}</span>{l.from} <span className="text-ocotillo-ink">→</span> {l.to}</span>
              <span className="num text-ink/70 md:text-ink pl-9 md:pl-0">{l.km}</span>
              <span className="num text-right text-ink/70 md:text-ink">{l.time}</span>
            </li>
          ))}
          <li className="grid grid-cols-2 md:grid-cols-[1fr_12rem_12rem] gap-x-4 gap-y-1 py-5 border-b border-ink font-medium">
            <span className="col-span-2 md:col-span-1">Ruta completa</span>
            <span className="num">{site.legsTotal.km}</span>
            <span className="num text-right">{site.legsTotal.time}</span>
          </li>
        </ul>
        <p className="mt-5 text-[14px] text-ink/70">{site.legsExtra.label}: {site.legsExtra.km}, {site.legsExtra.time}</p>
      </div>
    </section>
  );
}
