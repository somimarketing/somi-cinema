import { Fragment, type ElementType } from "react";

/**
 * Split: divide un titular en palabras enmascaradas para revelarlas al hacer
 * scroll (lo anima MotionDirector o la sección que lo contiene).
 * En titulares el texto completo queda en aria-label; en párrafos y spans va en
 * un span sr-only (aria-label no vale en elementos genéricos). Sin JS se ve tal cual.
 */
export type Part = { t: string; it?: boolean; br?: boolean };

type Props = {
  parts: Part[] | string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  className?: string;
  /** "scroll" (por defecto) lo anima el director; "manual" lo anima su sección */
  mode?: "scroll" | "manual";
  stagger?: number;
};

export default function Split({ parts, as = "h2", className = "", mode = "scroll", stagger }: Props) {
  const list: Part[] = typeof parts === "string" ? [{ t: parts }] : parts;
  const label = list.map((p) => p.t).join(" ").replace(/\s+/g, " ").trim();
  const Tag = as as ElementType;
  const heading = as === "h1" || as === "h2" || as === "h3";
  return (
    <Tag
      className={className}
      aria-label={heading ? label : undefined}
      data-split={mode === "scroll" ? "" : undefined}
      data-split-manual={mode === "manual" ? "" : undefined}
      data-stagger={stagger}
    >
      {heading ? null : <span className="sr-only">{label}</span>}
      {list.map((p, i) => (
        <Fragment key={i}>
          {p.t.split(" ").filter(Boolean).map((w, j, arr) => (
            <Fragment key={j}>
              <span className="sw" aria-hidden>
                <span className={p.it ? "it" : undefined}>{w}</span>
              </span>
              {j < arr.length - 1 ? " " : null}
            </Fragment>
          ))}
          {p.br ? <br /> : i < list.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
