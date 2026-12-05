"use client";
import { useEffect, useState } from "react";
import { site } from "@/content/site.config";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [onHero, setOnHero] = useState(true); // sobre la foto del hero: texto claro sin mezcla

  useEffect(() => {
    let last = 0;
    const on = () => {
      const y = window.scrollY;
      setHidden(y > 200 && y > last);
      setOnHero(y < window.innerHeight - 90); // fuera del hero: barra sólida para asegurar 4.5:1
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const l = window.__lenis;
    if (open) l?.stop(); else l?.start();
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el as HTMLElement, { duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 wrap flex items-center justify-between py-5 text-caliche ${onHero ? "legible" : "bg-[rgba(23,19,15,0.94)]"} transition-[transform,background-color] duration-700 ${hidden && !open ? "-translate-y-full" : ""}`}
        style={{ transitionTimingFunction: "var(--ease-out)" }}
      >
        <a href="#top" onClick={(e) => { e.preventDefault(); go("#top"); }} className="display text-[22px] tracking-[-0.03em]">
          {site.brand.name}
        </a>
        <nav className="hidden md:flex items-center gap-9 text-[14px]">
          {site.nav.links.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => { e.preventDefault(); go(l.href); }} className="link-u">
              {l.label}
            </a>
          ))}
          <a href={site.nav.cta.href} onClick={(e) => { e.preventDefault(); go(site.nav.cta.href); }} className="link-u font-medium">
            {site.nav.cta.label} →
          </a>
        </nav>
        <button className="md:hidden text-[14px]" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu">
          {open ? "Cerrar" : "Menú"}
        </button>
      </header>
      <div
        id="menu"
        className={`fixed inset-0 z-40 bg-ink text-caliche wrap flex flex-col justify-end pb-14 transition-[clip-path] duration-700 md:hidden ${open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)] pointer-events-none"}`}
        style={{ transitionTimingFunction: "var(--ease-in-out)" }}
      >
        {[...site.nav.links, site.nav.cta].map((l, i) => (
          <a key={l.href} href={l.href} onClick={(e) => { e.preventDefault(); go(l.href); }} className="display text-[13vw] leading-[1.02] border-t border-caliche/15 py-2 flex justify-between items-baseline">
            {l.label}
            <span className="label text-caliche/70">0{i + 1}</span>
          </a>
        ))}
      </div>
    </>
  );
}
