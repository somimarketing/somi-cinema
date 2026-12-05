"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site.config";
import LocalClock from "@/components/motion/local-clock";

// En la vista de Somi el sitio vive bajo un subdirectorio; en tu sitio queda vacío.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Nav() {
  // Fuera de la portada (aviso de privacidad, 404) las anclas apuntan a las secciones de la portada.
  const home = usePathname() === "/";
  const to = (hash: string) => (home ? hash : `${base}/${hash === "#top" ? "" : hash}`);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 240 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    if (open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        data-intro="nav"
        className={`wrap fixed inset-x-0 top-0 z-50 text-salt mix-blend-difference transition-transform duration-700 [transition-timing-function:var(--ease-out)] ${hidden && !open ? "-translate-y-full" : "translate-y-0"}`}
      >
        <div className="flex items-center justify-between py-5 md:py-6">
          <a href={to("#top")} className="display text-[24px] leading-none tracking-[-0.04em] md:text-[27px]" aria-label={`${site.brand.name}, inicio`}>
            {site.brand.name}
          </a>
          <nav aria-label="Principal" className="hidden items-center gap-9 md:flex">
            {site.nav.slice(0, -1).map((l) => (
              <a key={l.href} href={to(l.href)} className="link-draw text-[14px]">{l.label}</a>
            ))}
          </nav>
          <div className="hidden items-center gap-8 md:flex">
            <span className="label opacity-70">Hora local <LocalClock timeZone={site.contact.timeZone} /></span>
            <a href={to("#reservar")} className="link-draw text-[14px]">Reservar mesa</a>
          </div>
          <button
            type="button"
            className="relative z-[60] text-[14px] md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Cerrar" : "Menú"}
          </button>
        </div>
      </header>

      <div
        id="menu-movil"
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-night px-[var(--gutter)] pb-10 pt-28 text-salt transition-[clip-path] duration-700 [transition-timing-function:var(--ease-in-out)] md:hidden ${open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"}`}
        aria-hidden={!open}
      >
        <nav aria-label="Menú móvil" className="flex flex-col gap-2">
          {site.nav.map((l, i) => (
            <a
              key={l.href}
              href={to(l.href)}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="display text-[15vw] leading-[0.98] tracking-[-0.045em] transition-[opacity,transform] duration-700 [transition-timing-function:var(--ease-out)]"
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms", opacity: open ? 1 : 0, transform: open ? "none" : "translateY(30%)" }}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-end justify-between text-[13px] text-tide">
          <span>Hora local <LocalClock timeZone={site.contact.timeZone} /></span>
          {site.contact.instagram.href ? (
            <a href={site.contact.instagram.href} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>{site.contact.instagram.label}</a>
          ) : (
            <span>{site.contact.instagram.label}</span>
          )}
        </div>
      </div>
    </>
  );
}
