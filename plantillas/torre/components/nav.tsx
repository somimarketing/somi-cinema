"use client";
import { useEffect, useState } from "react";
import site from "@/content/site.config";
import { ScrollTrigger } from "@/lib/gsap";

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
      <path d="M2 10 10 2M4 2h6v6" />
    </svg>
  );
}

export function SquareArrow({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-grid size-[14px] place-items-center border border-current/40 ${className}`} aria-hidden>
      <Arrow className="size-[7px]" />
    </span>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { nav, brand } = site;

  // Invierte los botones sobre secciones oscuras.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>("[data-nav='dark']").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top top+=24",
          end: "bottom top+=24",
          toggleClass: { targets: document.documentElement, className: "nav-dark" },
        });
      });
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between p-[var(--gutter)]">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu"
            className="nav-btn group flex h-[26px] w-[52px] items-center justify-center rounded-[3px]"
          >
            <span className="sr-only">{nav.menuLabel}</span>
            <span className="relative block h-[7px] w-[18px]" aria-hidden>
              <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${open ? "translate-y-[3px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-px bg-current transition-all duration-500 ${open ? "w-full -translate-y-[3px] -rotate-45" : "w-2/3"}`} />
            </span>
          </button>
          <a href="#oficinas" className="nav-ghost grid size-[26px] place-items-center rounded-[3px]" aria-label={nav.favoritesLabel}>
            <svg viewBox="0 0 16 16" className="size-[12px]" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
              <path d="M8 13.5S2 10 2 5.8A3 3 0 0 1 8 4.4a3 3 0 0 1 6 1.4C14 10 8 13.5 8 13.5Z" />
            </svg>
          </a>
        </div>
        <a
          href={nav.cta.href}
          className="nav-btn label pointer-events-auto flex h-[26px] w-[min(46vw,300px)] items-center justify-between rounded-[3px] pl-3 pr-[6px] md:w-[clamp(220px,16vw,420px)]"
        >
          <span>{nav.cta.label}</span>
          <SquareArrow />
        </a>
      </header>

      {/* Menú a pantalla completa */}
      <div
        id="menu"
        role="dialog"
        aria-modal="true"
        aria-label={nav.menuLabel}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 bg-paper text-ink transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)] ${open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}
      >
        <div className="grid h-full grid-cols-12 gap-[var(--gutter)] px-[var(--gutter)] pb-[var(--gutter)] pt-24">
          <p className="label col-span-12 text-muted md:col-span-3">{brand.name}</p>
          <ul className="col-span-12 md:col-span-6">
            {nav.links.map((l, i) => (
              <li key={l.href + i} className="overflow-hidden border-b border-ink/10">
                <a
                  href={l.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="display flex items-baseline justify-between py-2 text-[clamp(34px,4.6vw,76px)] transition-[padding] duration-500 hover:pl-4"
                  style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }}
                >
                  {l.label}
                  <span className="label text-muted">{String(i + 1).padStart(2, "0")}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="col-span-12 flex flex-col justify-end gap-1 md:col-span-3 md:items-end md:text-right">
            <a className="label" href={`tel:${nav.contact.phone.replace(/\s/g, "")}`} tabIndex={open ? 0 : -1}>{nav.contact.phone}</a>
            <a className="label" href={`mailto:${nav.contact.email}`} tabIndex={open ? 0 : -1}>{nav.contact.email}</a>
            <p className="body-s mt-2 max-w-64 text-muted">{nav.contact.address}</p>
          </div>
        </div>
      </div>
    </>
  );
}
