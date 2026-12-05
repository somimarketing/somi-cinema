"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotionHydrated } from "@/lib/use-reduced-motion-hydrated";
import site, { type ChatLine } from "@/content/site.config";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Ticks() {
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden className="text-live">
      <path d="M1 5.2 3.8 8 9.6 1.8M6.6 8l.2.1L14.6 1.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Bubble({ line, compact = false }: { line: ChatLine; compact?: boolean }) {
  const mine = line.from === "cliente";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`relative max-w-[82%] ${compact ? "px-3 py-2 text-[13.5px]" : "px-3.5 py-2.5 text-[14.5px]"} leading-[1.38] tracking-[-0.005em] ${
          mine ? "rounded-[16px] rounded-br-[5px] bg-bone text-ink" : "rounded-[16px] rounded-bl-[5px] bg-[#23231F] text-bone"
        }`}
      >
        {line.text}
        <span className={`ml-2 inline-flex translate-y-[2px] items-center gap-1 align-baseline font-mono text-[10px] ${mine ? "text-ink/60" : "text-bone/55"}`}>
          {line.time}
          {mine && <Ticks />}
        </span>
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-1 rounded-[16px] rounded-bl-[5px] bg-[#23231F] px-4 py-3.5" aria-label="escribiendo">
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot block h-[6px] w-[6px] rounded-full bg-bone/70" />
        ))}
      </div>
    </div>
  );
}

/**
 * Conversación en vivo: los mensajes del guion del config aparecen en secuencia,
 * con indicador de "escribiendo" en las respuestas del agente.
 * `onSpeaking` avisa cuándo el agente escribe (para encender el orbe).
 */
export default function ChatDemo({ onSpeaking, className = "" }: { onSpeaking?: (v: boolean) => void; className?: string }) {
  const chat = site.hero.chat;
  const reduce = useReducedMotionHydrated();
  const [scene, setScene] = useState(0);
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const lines = chat.scenarios[scene].lines;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => { onSpeaking?.(typing); }, [typing, onSpeaking]);

  // Reloj de la conversación
  useEffect(() => {
    if (reduce || !inView) return;
    let t: ReturnType<typeof setTimeout>;
    if (count >= lines.length) {
      t = setTimeout(() => { setCount(0); setScene((s) => (s + 1) % chat.scenarios.length); }, 4200);
      return () => clearTimeout(t);
    }
    const next = lines[count];
    if (next.from === "agente") {
      // pausa breve de "lectura", luego escribe
      const t0 = setTimeout(() => setTyping(true), 450);
      t = setTimeout(() => { setTyping(false); setCount((c) => c + 1); }, 450 + Math.min(2400, 700 + next.text.length * 18));
      return () => { clearTimeout(t0); clearTimeout(t); };
    } else {
      t = setTimeout(() => setCount((c) => c + 1), count === 0 ? 700 : 1500);
    }
    return () => clearTimeout(t);
  }, [count, inView, lines, reduce, chat.scenarios.length]);

  const pick = (i: number) => { setTyping(false); setScene(i); setCount(0); };

  return (
    <div ref={rootRef} className={className}>
      <div className="relative overflow-hidden rounded-[34px] bg-[#0F0F0E] p-[7px] shadow-[0_60px_120px_-30px_rgba(0,0,0,.9),0_0_0_1px_rgba(236,232,222,.09)]">
        <div className="relative flex h-[540px] flex-col overflow-hidden rounded-[28px] bg-[#141412] md:h-[580px]">
          {/* Encabezado */}
          <div className="flex items-center gap-3 border-b hairline bg-[#181816] px-4 pb-3 pt-4">
            <svg width="10" height="16" viewBox="0 0 10 16" aria-hidden className="text-bone/60"><path d="M8 2 2 8l6 6" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
            <span className="relative h-9 w-9 shrink-0 rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #FFD3B5, var(--c-signal) 45%, var(--c-ember) 90%)" }} aria-hidden />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[15px] font-medium tracking-[-0.01em] text-bone">{chat.contact}</p>
              <p className="h-4 text-[12px] text-bone/55">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={typing ? "t" : "o"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.25 }} className={`inline-block ${typing ? "text-signal" : ""}`}>
                    {typing ? chat.typing : chat.online}
                  </motion.span>
                </AnimatePresence>
              </p>
            </div>
          </div>

          {/* Mensajes */}
          <div className="relative flex flex-1 flex-col justify-end gap-2 overflow-hidden px-3 pb-3 [mask-image:linear-gradient(180deg,transparent,#000_18%)]" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              {lines.slice(0, reduce ? lines.length : count).map((l, i) => (
                <motion.div
                  key={`${scene}-${i}`}
                  layout="position"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.5, ease: EASE }}
                  style={{ transformOrigin: l.from === "cliente" ? "100% 100%" : "0% 100%" }}
                >
                  <Bubble line={l} />
                </motion.div>
              ))}
              {typing && (
                <motion.div key="typing" layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.35, ease: EASE }}>
                  <TypingBubble />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Barra de escritura */}
          <div className="flex items-center gap-2 px-3 pb-4">
            <div className="flex h-11 flex-1 items-center rounded-full bg-[#1E1E1B] px-4 text-[14px] text-bone/55">{chat.placeholder}</div>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-signal text-night" aria-hidden>
              <svg width="14" height="18" viewBox="0 0 14 18" fill="none"><rect x="4" y="1" width="6" height="10" rx="3" fill="currentColor" /><path d="M1.5 8.5a5.5 5.5 0 0 0 11 0M7 14v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </span>
          </div>
        </div>
      </div>

      {/* Escenarios */}
      <div className="mt-4 flex justify-center gap-1" role="tablist" aria-label="Ejemplos de conversación">
        {chat.scenarios.map((s, i) => (
          <button
            key={s.label}
            role="tab"
            aria-selected={scene === i}
            onClick={() => pick(i)}
            className={`relative h-9 rounded-[8px] px-3.5 text-[13px] transition-colors duration-300 ${scene === i ? "text-bone" : "text-bone/55 hover:text-bone/80"}`}
          >
            {scene === i && <motion.span layoutId="scene-pill" className="absolute inset-0 rounded-[8px] bg-bone/[0.08]" transition={{ duration: 0.5, ease: EASE }} />}
            <span className="relative">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
