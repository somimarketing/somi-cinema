"use client";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import site, { type Property } from "@/content/site.config";
import { waLink } from "@/lib/whatsapp";
import WaIcon from "@/components/wa-icon";

const L = site.listings.labels;

/** Ficha de la propiedad en un panel lateral: galería, datos y botón de WhatsApp con mensaje listo. */
export default function PropertyDrawer({ property, onClose }: { property: Property | null; onClose: () => void }) {
  const [shown, setShown] = useState<Property | null>(property);
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState<Property | null>(property);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const open = !!property;
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  // Conserva la última ficha mientras el panel se cierra (estado derivado, sin efecto).
  if (property !== prev) {
    setPrev(property);
    if (property) { setShown(property); setIdx(0); }
  }

  useEffect(() => {
    if (!open) return;
    const lenis = window.__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => closeBtn.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [open, onClose]);

  const p = shown;
  const specs = p
    ? [
        { k: L.price, v: p.price },
        { k: L.area, v: p.area },
        ...(p.bedrooms ? [{ k: L.bedrooms, v: p.bedrooms }] : []),
        ...(p.bathrooms ? [{ k: L.bathrooms, v: p.bathrooms }] : []),
        { k: L.zone, v: p.zone },
        { k: "Operación", v: L[p.operation] },
      ]
    : [];

  if (!mounted) return null;
  return createPortal(
    <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={L.close}
        onClick={onClose}
        className={`absolute inset-0 bg-sea-deep/55 transition-opacity duration-700 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={p?.title}
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto overscroll-contain bg-salt transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] md:w-[min(54vw,820px)] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {p && (
          <>
            <div className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-line bg-salt/90 px-6 backdrop-blur-md md:px-10">
              <span className="label text-muted">{L[p.operation]} · {p.type}</span>
              <button ref={closeBtn} type="button" onClick={onClose} className="label u-link py-2">{L.close}</button>
            </div>

            <div className="grade relative aspect-[4/3] shrink-0 overflow-hidden bg-dune md:aspect-[16/10]">
              {p.gallery.map((g, i) => (
                <Image
                  key={g.src + i}
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes="(min-width: 768px) 54vw, 100vw"
                  className={`object-cover transition-[opacity,transform] duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] ${i === idx ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
                />
              ))}
              <div className="absolute bottom-3 right-3 z-[2] flex gap-1.5">
                <button type="button" aria-label="Foto anterior" onClick={() => setIdx((idx - 1 + p.gallery.length) % p.gallery.length)} className="grid h-10 w-10 place-items-center rounded-[2px] bg-salt/90 text-ink backdrop-blur hover:bg-salt">←</button>
                <button type="button" aria-label="Foto siguiente" onClick={() => setIdx((idx + 1) % p.gallery.length)} className="grid h-10 w-10 place-items-center rounded-[2px] bg-salt/90 text-ink backdrop-blur hover:bg-salt">→</button>
              </div>
              <p className="label tabular absolute bottom-4 left-4 z-[2] text-foam mix-blend-difference">{idx + 1} / {p.gallery.length}</p>
            </div>
            <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto px-6 pt-3 md:px-10">
              {p.gallery.map((g, i) => (
                <button key={g.src + i} type="button" onClick={() => setIdx(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === idx} className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[2px] transition-opacity ${i === idx ? "opacity-100 ring-1 ring-ink" : "opacity-55 hover:opacity-90"}`}>
                  <Image src={g.src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>

            <div className="px-6 pb-12 pt-10 md:px-10">
              <h3 className="display text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[1]">{p.title}</h3>
              <p className="mt-6 max-w-[52ch] text-[17px] leading-[1.6] text-ink/80">{p.summary}</p>

              <dl className="mt-10 grid grid-cols-2 border-t border-line md:grid-cols-3">
                {specs.map((s) => (
                  <div key={s.k} className="border-b border-line py-4 pr-4">
                    <dt className="label text-muted">{s.k}</dt>
                    <dd className="tabular mt-2 text-[17px]">{s.v}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-10 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-4 text-[16px]"><span aria-hidden className="mt-[0.7em] h-px w-5 shrink-0 bg-accent" />{f}</li>
                ))}
              </ul>

              <a
                href={waLink(`Hola, me interesa la propiedad "${p.title}" (${L[p.operation].toLowerCase()}). ¿Me pueden dar más información?`)}
                target="_blank"
                rel="noopener noreferrer"
                className="label mt-12 flex h-14 w-full items-center justify-center gap-3 rounded-[2px] bg-sea text-foam transition-colors duration-500 hover:bg-accent"
              >
                <WaIcon className="h-[18px] w-[18px]" />
                <span className="roll"><span>{L.ask}</span><span aria-hidden>{L.ask}</span></span>
              </a>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
