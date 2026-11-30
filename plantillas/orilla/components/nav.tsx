"use client";
import { useEffect, useState } from "react";
import site from "@/content/site.config";
import { waLink } from "@/lib/whatsapp";
import BrandMark from "@/components/brand-mark";

/** Barra superior. Cambia de color según la sección que tiene debajo (data-nav="dark" | "light"). */
export default function Nav() {
  const [dark, setDark] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    let last = window.scrollY;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      const sections = document.querySelectorAll<HTMLElement>("[data-nav]");
      let theme = "light";
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= 36 && r.bottom > 36) theme = s.dataset.nav || "light";
      }
      setDark(theme === "dark");
      const hide = y > last && y > window.innerHeight * 2.4;
      setHidden(hide);
      document.documentElement.dataset.navHidden = hide ? "1" : "0";
      last = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const lenis = window.__lenis;
    if (open) lenis?.stop(); else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tone = open ? "text-foam" : dark ? "text-foam" : "text-ink";

  return (
    <>
      <header
        className={`px-gutter fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between transition-[transform,color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:h-20 ${tone} ${hidden && !open ? "-translate-y-full" : ""}`}
      >
        <a href="#inicio" className="flex items-center gap-3 md:gap-4" aria-label={`${site.brand.name}, inicio`}>
          <BrandMark height={26} on="both" dark={dark || open} />
          <span className="display text-[18px] leading-none tracking-[-0.02em] md:text-[21px]">{site.brand.name}</span>
          <span className="label hidden pl-1 opacity-70 xl:inline">{site.brand.descriptor}</span>
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-9 md:flex">
          {site.nav.links.map((l) => (
            <a key={l.href} href={l.href} className="label u-link py-1">{l.label}</a>
          ))}
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`label flex h-10 items-center rounded-[2px] border px-4 transition-colors duration-500 ${dark ? "border-foam/40 hover:bg-foam hover:text-ink" : "border-ink/25 hover:bg-ink hover:text-salt"}`}
          >
            <span className="roll"><span>{site.nav.cta}</span><span aria-hidden>{site.nav.cta}</span></span>
          </a>
        </nav>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="menu-movil"
          className="label relative -mr-2 flex h-11 items-center gap-3 px-2 md:hidden"
        >
          <span>{open ? "Cerrar" : "Menú"}</span>
          <span className="relative block h-[9px] w-6" aria-hidden>
            <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${open ? "translate-y-[4px] rotate-[20deg]" : ""}`} />
            <span className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ${open ? "-translate-y-[4px] -rotate-[20deg]" : ""}`} />
          </span>
        </button>
      </header>

      <div
        id="menu-movil"
        className={`fixed inset-0 z-40 flex flex-col justify-end bg-sea-deep px-gutter pb-10 pt-24 text-foam transition-[clip-path] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] md:hidden ${open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}
        aria-hidden={!open}
      >
        <nav aria-label="Menú móvil" className="flex flex-col gap-1">
          {site.nav.links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="display border-b border-foam/15 py-4 text-[44px] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms", transform: open ? "none" : "translateY(30px)", opacity: open ? 1 : 0 }}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href={waLink()}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={open ? 0 : -1}
          className="label mt-10 flex h-14 items-center justify-center rounded-[2px] bg-foam text-ink"
        >
          {site.nav.cta} por WhatsApp
        </a>
      </div>
    </>
  );
}
