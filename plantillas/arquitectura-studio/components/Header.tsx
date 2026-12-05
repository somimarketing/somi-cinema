"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/content/site.config";
import Wordmark from "./Wordmark";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 160 && y > last + 2 ? true : y < last - 2 ? false : (h) => h);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const lenis = window.__lenis;
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-[#f4f1ec] mix-blend-difference transition-transform duration-700 ease-[var(--ease-out)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="wrap flex items-center justify-between py-5 md:py-7">
          {/* El nombre accesible es el texto del logotipo más ", inicio" (WCAG 2.5.3). */}
          <Link href="/" className="text-[19px] md:text-[21px]">
            <Wordmark />
            <span className="sr-only">, inicio</span>
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-10 text-[15px]">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-line">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className="md:hidden text-[15px]"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Cerrar" : "Menú"}
          </button>
        </div>
      </header>

      <div
        id="menu-movil"
        className={`fixed inset-0 z-40 flex flex-col justify-end bg-ink text-paper transition-[clip-path] duration-700 ease-[var(--ease-out)] md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
        aria-hidden={!open}
      >
        <nav aria-label="Menú" className="wrap pb-14">
          <ul className="flex flex-col gap-2">
            {site.nav.map((item, i) => (
              <li
                key={item.href}
                className="transition-all duration-700 ease-[var(--ease-out)]"
                style={{
                  transitionDelay: open ? `${120 + i * 60}ms` : "0ms",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(24px)",
                }}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className="display block text-[clamp(3rem,15vw,5rem)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12 flex justify-between border-t border-white/15 pt-5 text-[14px] text-paper/60">
            <a href={`mailto:${site.contact.email}`} tabIndex={open ? 0 : -1}>
              {site.contact.email}
            </a>
            <span>{site.contact.phone}</span>
          </div>
        </nav>
      </div>
    </>
  );
}
