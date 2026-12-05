"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotionHydrated } from "@/lib/use-reduced-motion-hydrated";
import site from "@/content/site.config";
import AgentOrb from "./agent-orb";
import RiseHeading from "./rise-heading";

const EASE = [0.16, 1, 0.3, 1] as const;
const WPS = 3.6; // palabras por segundo

export default function Voice() {
  const v = site.voice;
  const col = site.theme.colors;
  const reduce = useReducedMotionHydrated();
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [lineState, setLine] = useState(0);
  const [wordState, setWord] = useState(0);
  const line = reduce ? v.transcript.length - 1 : lineState;
  const word = reduce ? 999 : wordState;
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // Karaoke: avanza palabra por palabra, luego a la siguiente línea
  useEffect(() => {
    if (reduce || !inView) return;
    const total = v.transcript[line].text.split(" ").length;
    let t: ReturnType<typeof setTimeout>;
    if (word < total) t = setTimeout(() => setWord((w) => w + 1), 1000 / WPS);
    else if (line < v.transcript.length - 1) t = setTimeout(() => { setLine((l) => l + 1); setWord(0); }, 900);
    else t = setTimeout(() => { setLine(0); setWord(0); setSecs(0); }, 3600);
    return () => clearTimeout(t);
  }, [inView, line, word, reduce, v.transcript]);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const current = v.transcript[line];
  const speaking = current.from === "agente" && word < current.text.split(" ").length && inView;
  const timer = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  const shown = v.transcript.slice(Math.max(0, line - 1), line + 1);

  return (
    <section id="voz" className="relative overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-3 lg:pt-4">{v.label}</p>
          <div className="lg:col-span-9">
            <RiseHeading text={v.title} className="t-h2 max-w-[13ch] text-bone" />
            <p className="t-lead mt-6 max-w-[34rem] text-bone/60">{v.lead}</p>
          </div>
        </div>

        <div ref={ref} className="relative mt-10 grid items-center gap-6 md:mt-12 lg:grid-cols-12">
          <div className="relative mx-auto aspect-square w-full max-w-[560px] lg:col-span-6">
            <AgentOrb className="absolute inset-[-12%]" energy={speaking ? 1 : 0.08} deep={col.ember} body={col.signal} radius={0.3} label="Orbe que representa al agente de voz" />
          </div>

          <div className="relative lg:col-span-5 lg:col-start-8">
            <div className="flex items-center justify-between border-b hairline pb-4 text-[13px]">
              <span className="flex items-center gap-2 text-bone/70"><span className="live-dot h-2 w-2 rounded-full bg-live" />Llamada en curso</span>
              <span className="font-mono tabular-nums text-bone/50">{timer}</span>
            </div>
            <div className="flex min-h-[300px] flex-col justify-end gap-7 pt-8 md:min-h-[330px]" aria-live="polite">
              {shown.map((l) => {
                const idx = v.transcript.indexOf(l);
                const ws = l.text.split(" ");
                const done = idx < line;
                // La línea anterior se atenúa solo en el texto (55 %), no en la etiqueta, para conservar contraste AA.
                return (
                  <motion.div key={idx + "-" + l.text.slice(0, 8)} layout="position" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                    <p className={`mb-2 font-mono text-[11px] ${l.from === "agente" ? "text-signal" : "text-bone/55"}`}>{l.from === "agente" ? v.agentLabel : v.callerLabel}</p>
                    <p className="font-display text-[clamp(22px,2vw,30px)] font-medium leading-[1.2] tracking-[-0.025em]">
                      {ws.map((w, i) => (
                        <span key={i} className="transition-colors duration-300" style={{ color: done ? "rgba(236,232,222,.55)" : i < word ? "var(--c-bone)" : "rgba(236,232,222,.18)" }}>
                          {w}{i < ws.length - 1 ? " " : ""}
                        </span>
                      ))}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        <ul className="mt-16 grid gap-px overflow-hidden rounded-[16px] bg-bone/10 md:mt-24 md:grid-cols-3">
          {v.points.map((p) => (
            <li key={p.title} className="bg-night p-6 md:p-8">
              <h3 className="t-h3 text-bone">{p.title}</h3>
              <p className="mt-2 max-w-[22rem] text-[15px] leading-[1.55] text-bone/55">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
