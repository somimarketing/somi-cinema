"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import site from "@/content/site.config";

export function Mark({ size = 18 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: "radial-gradient(circle at 34% 30%, #FFD3B5 0%, var(--c-signal) 42%, var(--c-ember) 92%)", boxShadow: "0 0 18px -2px color-mix(in srgb, var(--c-signal) 70%, transparent)" }}
    />
  );
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`transition-[background-color,backdrop-filter,border-color] duration-500 border-b ${scrolled || open ? "bg-night/75 backdrop-blur-xl border-bone/10" : "border-transparent"}`}>
        <nav className="wrap flex h-[var(--nav-h)] items-center justify-between" aria-label="Principal">
          <a href="#inicio" className="flex items-center gap-2.5 text-[17px] font-medium tracking-[-0.02em] text-bone">
            <Mark />
            {site.brand.name}
          </a>
          <ul className="hidden items-center gap-1 lg:flex">
            {site.nav.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="rounded-[8px] px-3.5 py-2 text-[14px] text-bone/65 transition-colors hover:text-bone">{l.label}</a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href={site.nav.primary.href} className="btn btn-signal hidden !h-10 !px-4 !text-[14px] sm:inline-flex">{site.nav.primary.label}</a>
            <button
              className="grid h-10 w-10 place-items-center rounded-[10px] text-bone lg:hidden"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 top-0 h-[1.5px] w-5 bg-current transition-transform duration-500 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-[1.5px] w-5 bg-current transition-transform duration-500 ${open ? "-translate-y-[5.5px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </nav>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            className="fixed inset-x-0 bottom-0 top-[var(--nav-h)] bg-night lg:hidden"
          >
            <ul className="wrap flex flex-col pt-6">
              {site.nav.links.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="block border-b hairline py-4 font-display text-[34px] font-medium tracking-[-0.04em] text-bone">{l.label}</a>
                </motion.li>
              ))}
            </ul>
            <div className="wrap mt-8">
              <a href={site.nav.primary.href} onClick={() => setOpen(false)} className="btn btn-signal w-full justify-center">{site.nav.primary.label}</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
