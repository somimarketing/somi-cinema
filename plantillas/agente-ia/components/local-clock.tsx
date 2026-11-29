"use client";
import { useEffect, useState } from "react";

/** Hora local de quien visita, en formato 12 h de México. Se monta en el cliente. */
export default function LocalClock({ template }: { template: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () => new Intl.DateTimeFormat("es-MX", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()).replace(/\s?([ap])\.?\s?m\.?/i, " $1.m.");
    const first = setTimeout(() => setNow(fmt()), 0);
    const id = setInterval(() => setNow(fmt()), 15000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  const [a, b] = template.split("{hora}");
  return (
    <span suppressHydrationWarning>
      {a}
      <span className="tabular-nums text-bone">{now ?? "··:··"}</span>
      {b}
    </span>
  );
}
