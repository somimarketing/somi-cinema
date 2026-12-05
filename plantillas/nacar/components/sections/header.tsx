"use client";
import { useEffect, useState } from "react";
import site from "@/content/site.config";
import { waLink } from "@/lib/wa";
import { Arrow, WhatsAppGlyph } from "@/components/ui";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > window.innerHeight * 0.9 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    if (href.startsWith("#") && window.__lenis) {
      e.preventDefault();
      window.__lenis.scrollTo(href, { offset: 0, duration: 1.4 });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-out-soft)] ${hidden && !open ? "-translate-y-full" : "translate-y-0"} ${scrolled && !open ? "bg-porcelain/88 shadow-[0_1px_0_var(--c-line)] backdrop-blur-md" : ""}`}
      >
        <div className="gx flex h-[var(--header-h)] items-center justify-between gap-6">
          <a href="#top" onClick={go("#top")} className="group flex items-baseline gap-3">
            <span className="font-display text-[30px] font-[350] leading-none tracking-[-0.03em] md:text-[34px]">{site.brand.name}</span>
            <span className="t-label hidden text-muted lg:inline">{site.brand.descriptor}</span>
            {/* El nombre accesible es el texto que se lee en pantalla más ", inicio" (WCAG 2.5.3). */}
            <span className="sr-only">, inicio</span>
          </a>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Principal">
            {site.nav.links.map((l) => (
              <a key={l.href} href={l.href} onClick={go(l.href)} className="t-small text-ink/80 transition-colors hover:text-ink">
                <span className="u-link" style={{ backgroundSize: "0% 1px" }}>{l.label}</span>
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ink hidden !h-11 !px-4 !text-[14px] sm:inline-flex">
              <WhatsAppGlyph className="opacity-90" />
              <span>{site.nav.cta}</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="relative -mr-2 grid h-11 w-11 place-items-center md:hidden"
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
            >
              <span className={`absolute h-px w-6 bg-ink transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
              <span className={`absolute h-px w-6 bg-ink transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-movil"
        className={`fixed inset-0 z-40 flex flex-col bg-porcelain pt-[var(--header-h)] transition-[clip-path] duration-700 ease-[var(--ease-in-out-soft)] md:hidden ${open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}
        aria-hidden={!open}
      >
        <nav className="gx flex flex-1 flex-col justify-center gap-1" aria-label="Menú móvil">
          {site.nav.links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={go(l.href)}
              tabIndex={open ? 0 : -1}
              className="flex items-baseline justify-between border-b border-line py-4"
              style={{ transition: `opacity 600ms ${150 + i * 60}ms, transform 800ms ${150 + i * 60}ms var(--ease-out-expo)`, opacity: open ? 1 : 0, transform: open ? "none" : "translateY(18px)" }}
            >
              <span className="font-display text-[40px] font-light leading-none tracking-[-0.03em]">{l.label}</span>
              <span className="t-num text-[15px] text-muted">0{i + 1}</span>
            </a>
          ))}
        </nav>
        <div className="gx pb-8">
          <a href={waLink()} target="_blank" rel="noopener" tabIndex={open ? 0 : -1} className="btn btn-ink w-full justify-between">
            <span className="flex items-center gap-3"><WhatsAppGlyph />{site.nav.cta}</span>
            <Arrow />
          </a>
        </div>
      </div>
    </>
  );
}
