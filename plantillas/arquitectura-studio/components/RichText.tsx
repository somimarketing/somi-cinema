import { Fragment } from "react";

/** Convierte "texto *énfasis* texto" en texto con la palabra en itálica serif. */
export function parseEmphasis(text: string) {
  return text.split(/(\*[^*]+\*)/g).filter(Boolean).map((part) => ({
    text: part.replace(/\*/g, ""),
    em: part.startsWith("*") && part.endsWith("*"),
  }));
}

export default function RichText({ text }: { text: string }) {
  return (
    <>
      {parseEmphasis(text).map((p, i) =>
        p.em ? (
          <span key={i} className="em">
            {p.text}
          </span>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </>
  );
}
