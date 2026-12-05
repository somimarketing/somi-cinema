"use client";
import Image from "next/image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import site, { type Property } from "@/content/site.config";
import { gsap, Flip, prefersReducedMotion } from "@/lib/gsap";
import RevealWords from "@/components/motion/reveal-words";
import PropertyDrawer from "./property-drawer";

const L = site.listings;
const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// "1 baño", no "1 baños": con 1 la etiqueta va en singular (Recámaras y Baños pierden la s final).
const withUnit = (n: string, label: string) => `${n} ${(n.trim() === "1" ? label.replace(/s$/, "") : label).toLowerCase()}`;

export function specLine(p: Property) {
  const parts: string[] = [];
  if (p.bedrooms) parts.push(withUnit(p.bedrooms, L.labels.bedrooms));
  if (p.bathrooms) parts.push(withUnit(p.bathrooms, L.labels.bathrooms));
  parts.push(`${p.area} ${L.labels.area}`);
  return parts.join(" · ");
}

function Card({ p, onOpen }: { p: Property; onOpen: (p: Property, el: HTMLElement) => void }) {
  return (
    <article data-flip-id={p.id} data-card className="group">
      <button
        type="button"
        onClick={(e) => onOpen(p, e.currentTarget)}
        data-cursor={L.labels.view}
        className="block w-full text-left"
      >
        {/* El nombre accesible incluye todo el texto visible de la tarjeta (WCAG 2.5.3), con "Ver ficha" al inicio. */}
        <span className="sr-only">{L.labels.view}: </span>
        <div className="grade relative aspect-[4/5] overflow-hidden rounded-[2px] bg-dune">
          <Image src={p.cover.src} alt={p.cover.alt} fill sizes="(min-width: 768px) 32vw, 92vw" className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
          <Image src={p.hover.src} alt="" fill sizes="(min-width: 768px) 32vw, 92vw" className="object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100" />
          <span className="label absolute left-3 top-3 z-[2] rounded-[2px] bg-salt/90 px-2.5 py-1.5 text-ink backdrop-blur-sm">
            {L.labels[p.operation]}
          </span>
        </div>
        <div className="mt-5 flex items-start justify-between gap-6">
          <div>
            <h3 className="display text-[clamp(1.5rem,1.9vw,2rem)] leading-[1.05]">{p.title}</h3>
            <p className="mt-2 text-[14px] text-muted">{L.labels.zone}: {p.zone}</p>
          </div>
          <p className="shrink-0 pt-1 text-right text-[14px]">
            <span className="label block text-muted">{L.labels.price}</span>
            <span className="tabular mt-1 block">{p.price}</span>
          </p>
        </div>
        <p className="mt-4 border-t border-line pt-3 text-[13px] text-muted">{specLine(p)}</p>
      </button>
    </article>
  );
}

function Filter({ label, n, on, onPick }: { label: string; n: number; on: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={n === 0 && !on}
      onClick={() => { if (!on) onPick(); }}
      className={`group relative flex items-baseline gap-1.5 py-2 text-[15px] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-35 ${on ? "text-ink" : "text-muted hover:text-ink"}`}
    >
      <span>{label}</span>
      <sup className="tabular text-[10px]">{n}</sup>
      <span className={`absolute inset-x-0 bottom-0 h-px origin-left bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50"}`} />
    </button>
  );
}

export default function Listings() {
  const [type, setType] = useState("todas");
  const [op, setOp] = useState("todas");
  const [active, setActive] = useState<Property | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const items = useMemo(
    () => L.items.filter((p) => (type === "todas" || p.type === type) && (op === "todas" || p.operation === op)),
    [type, op],
  );

  const capture = () => {
    if (grid.current && !prefersReducedMotion()) flipState.current = Flip.getState(grid.current.querySelectorAll("[data-card]"));
  };

  useIso(() => {
    const state = flipState.current;
    if (!state || !grid.current) return;
    flipState.current = null;
    Flip.from(state, {
      targets: grid.current.querySelectorAll("[data-card]"),
      duration: 0.95,
      ease: "expo.inOut",
      stagger: 0.03,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", delay: 0.25 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.45, ease: "power2.in" }),
      onComplete: () => window.dispatchEvent(new Event("resize")),
    });
  }, [items]);

  const count = (key: "type" | "operation", value: string) =>
    L.items.filter((p) =>
      key === "type"
        ? (value === "todas" || p.type === value) && (op === "todas" || p.operation === op)
        : (value === "todas" || p.operation === value) && (type === "todas" || p.type === type),
    ).length;

  return (
    <section id="propiedades" data-nav="light" className="px-gutter relative scroll-mt-20 pb-[clamp(6rem,12vw,11rem)]">
      <div className="grid grid-cols-12 gap-x-6 border-t border-line pt-8 md:pt-10">
        <p className="label col-span-12 text-muted md:col-span-3">{L.label}</p>
        <div className="col-span-12 mt-6 md:col-span-9 md:mt-0">
          <RevealWords text={L.title} italic={[3]} className="display max-w-[14ch] text-[clamp(2.6rem,6.4vw,6.8rem)]" />
          <p data-fade className="mt-8 max-w-[44ch] text-[17px] leading-[1.55] text-muted">{L.intro}</p>
        </div>
      </div>

      <div className="filter-bar sticky top-16 z-20 -mx-[var(--gutter)] mt-14 border-y border-line bg-salt/85 px-[var(--gutter)] backdrop-blur-md md:top-20 md:mt-20">
        <div className="no-scrollbar flex items-center gap-x-8 overflow-x-auto py-2 [mask-image:linear-gradient(90deg,#000_85%,transparent)] md:justify-between md:[mask-image:none]">
          <div role="group" aria-label="Tipo de propiedad" className="flex shrink-0 gap-x-6">
            {L.filters.type.map((f) => <Filter key={f.value} label={f.label} n={count("type", f.value)} on={type === f.value} onPick={() => { capture(); setType(f.value); }} />)}
          </div>
          <span aria-hidden className="h-5 w-px shrink-0 bg-line md:hidden" />
          <div role="group" aria-label="Operación" className="flex shrink-0 gap-x-6">
            {L.filters.operation.map((f) => <Filter key={f.value} label={f.label} n={count("operation", f.value)} on={op === f.value} onPick={() => { capture(); setOp(f.value); }} />)}
          </div>
          <p className="label tabular hidden shrink-0 text-muted lg:block" aria-live="polite">
            {String(items.length).padStart(2, "0")} {L.labels.results}
          </p>
        </div>
      </div>

      <div ref={grid} className="relative mt-12 grid grid-cols-1 gap-x-6 gap-y-14 md:mt-16 md:grid-cols-3 md:gap-y-20 md:[&>*:nth-child(3n+2)]:mt-24">
        {items.map((p) => (
          <Card key={p.id} p={p} onOpen={(pp, el) => { opener.current = el; setActive(pp); }} />
        ))}
      </div>
      {items.length === 0 && <p className="mt-16 text-muted">{L.labels.empty}</p>}

      <PropertyDrawer property={active} onClose={() => { setActive(null); opener.current?.focus(); }} />
    </section>
  );
}
