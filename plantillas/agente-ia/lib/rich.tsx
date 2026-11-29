import { Fragment } from "react";

/**
 * Convierte el marcado ligero del config en spans:
 *   *texto*   → itálica con serifa
 *   **texto** → color de señal
 */
export function Rich({ text, serifClass = "serif-accent", signalClass = "text-signal" }: { text: string; serifClass?: string; signalClass?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <span key={i} className={signalClass}>{p.slice(2, -2)}</span>;
        if (p.startsWith("*")) return <span key={i} className={serifClass}>{p.slice(1, -1)}</span>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export const plain = (text: string) => text.replace(/\*/g, "");

/** Divide en palabras conservando el marcado de cada una (para animaciones palabra por palabra). */
export function words(text: string) {
  const out: { w: string; serif: boolean; signal: boolean }[] = [];
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  for (const p of parts) {
    const signal = p.startsWith("**");
    const serif = !signal && p.startsWith("*");
    const raw = signal ? p.slice(2, -2) : serif ? p.slice(1, -1) : p;
    // Las frases marcadas se quedan juntas (no se parten entre líneas)
    if (serif || signal) out.push({ w: raw.trim().replace(/\s+/g, "\u00A0"), serif, signal });
    else raw.split(/\s+/).filter(Boolean).forEach((w) => out.push({ w, serif, signal }));
  }
  return out;
}

export const isDato = (s: string) => s.includes("[DATO]");
