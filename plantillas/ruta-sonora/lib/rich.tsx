import { Fragment, type ReactNode } from "react";

/** "*palabra*" → <em>, "\n" → salto de línea. */
export function rich(text: string): ReactNode {
  return text.split("\n").map((line, i, arr) => (
    <Fragment key={i}>
      {line.split(/(\*[^*]+\*)/g).map((part, j) =>
        part.startsWith("*") && part.endsWith("*") ? <em key={j}>{part.slice(1, -1)}</em> : <Fragment key={j}>{part}</Fragment>,
      )}
      {i < arr.length - 1 && <br />}
    </Fragment>
  ));
}

/** Líneas con máscara para animar cada una por separado. */
export function maskLines(text: string, className = "") {
  return text.split("\n").map((line, i) => (
    <span key={i} className={`mask-line ${className}`}>
      <span data-line>{rich(line)}</span>
    </span>
  ));
}

export const ready = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  const w = window as unknown as { __rsReady?: boolean };
  if (w.__rsReady) { cb(); return () => {}; }
  const h = () => cb();
  window.addEventListener("rs:ready", h, { once: true });
  return () => window.removeEventListener("rs:ready", h);
};
