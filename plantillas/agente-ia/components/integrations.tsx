"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import site from "@/content/site.config";
import { Mark } from "./nav";
import RiseHeading from "./rise-heading";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Diagrama: el agente al centro, cada canal o herramienta conectada con un pulso que viaja. */
export default function Integrations() {
  const g = site.integrations;
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const [size, setSize] = useState({ w: 1000, h: 560 });
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = g.items.length;
  const cx = size.w / 2, cy = size.h / 2;
  const rx = size.w * 0.42, ry = size.h * 0.4;
  const nodes = g.items.map((name, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + Math.PI / n;
    return { name, x: Math.round(cx + Math.cos(a) * rx), y: Math.round(cy + Math.sin(a) * ry) };
  });

  return (
    <section className="relative overflow-hidden py-24 md:py-36" aria-labelledby="int-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-3 lg:pt-4">{g.label}</p>
          <div className="lg:col-span-9">
            <RiseHeading text={g.title} className="t-h2 max-w-[14ch] text-bone" />
          </div>
        </div>

        {/* Diagrama (tableta y escritorio) */}
        <div ref={box} className="relative mt-16 hidden aspect-[16/8.5] w-full md:block">
          <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden>
            <defs>
              <radialGradient id="int-fade" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--c-signal)" stopOpacity=".16" />
                <stop offset="100%" stopColor="var(--c-signal)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx={cx} cy={cy} rx={rx * 0.55} ry={ry * 0.6} fill="url(#int-fade)" />
            <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="rgba(236,232,222,.07)" strokeDasharray="2 6" />
            {nodes.map((nd, i) => {
              const mx = Math.round((cx + nd.x) / 2 + (nd.y - cy) * 0.12);
              const my = Math.round((cy + nd.y) / 2 - (nd.x - cx) * 0.12);
              const d = `M${cx},${cy} Q${mx},${my} ${nd.x},${nd.y}`;
              const on = hover === null || hover === i;
              return (
                <g key={nd.name}>
                  <path d={d} fill="none" stroke="rgba(236,232,222,.12)" strokeWidth="1" />
                  <path
                    d={d} fill="none" stroke="var(--c-signal)" strokeWidth={hover === i ? 1.6 : 1.2} strokeLinecap="round"
                    strokeDasharray="14 206"
                    style={{ animation: reduce ? "none" : `dash ${2.6 + (i % 4) * 0.45}s linear ${-(i * 0.37)}s infinite`, opacity: on ? 1 : 0.15, transition: "opacity .4s" }}
                  />
                </g>
              );
            })}
          </svg>

          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3">
            <span className="relative grid h-24 w-24 place-items-center rounded-full bg-night shadow-[0_0_0_1px_rgba(236,232,222,.1),0_0_80px_-10px_var(--c-signal)]">
              <Mark size={46} />
            </span>
            <span className="font-mono text-[12px] text-bone/60">{g.center}</span>
          </div>

          {nodes.map((nd, i) => (
            <motion.div
              key={nd.name}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: nd.x, top: nd.y }}
              initial={reduce ? false : { opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.05 * i }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span className={`block whitespace-nowrap rounded-[10px] border px-4 py-2.5 text-[14px] tracking-[-0.01em] backdrop-blur transition-colors duration-300 ${hover === i ? "border-signal/60 bg-signal/10 text-bone" : "border-bone/12 bg-carbon/80 text-bone/75"}`}>
                {nd.name}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Móvil */}
        <div className="mt-12 md:hidden">
          <div className="mb-8 flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-night shadow-[0_0_0_1px_rgba(236,232,222,.1),0_0_50px_-8px_var(--c-signal)]"><Mark size={26} /></span>
            <span className="h-px flex-1 bg-gradient-to-r from-signal to-transparent" />
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {g.items.map((name) => (
              <li key={name} className="rounded-[10px] border border-bone/10 bg-carbon px-4 py-3 text-[14px] text-bone/80">{name}</li>
            ))}
          </ul>
        </div>
        <p className="mt-10 text-[13px] text-bone/55">{g.lead}</p>
      </div>
    </section>
  );
}
