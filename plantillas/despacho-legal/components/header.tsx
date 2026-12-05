"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import site from "@/content/site.config";
import { cn } from "@/lib/utils";
import { Wordmark } from "./wordmark";
import { BlockButton } from "./ui/button";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(isHome);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const hero = document.querySelector("[data-hero]") as HTMLElement | null;
      setOverHero(!!hero && y < hero.offsetHeight * 0.72 - 60);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const light = overHero; // texto blanco sobre el hero
  const compact = scrolled && !overHero;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,color] duration-500 ease-out-soft",
          light ? "bg-transparent text-paper" : "bg-paper text-ink",
        )}
      >
        <div className="gx">
          <div className={cn("relative grid h-[var(--header-h)] grid-cols-2 items-center border-b", light ? "border-paper/25" : "border-line")}>
            <Link href="/" aria-label={`${site.brand.name}, inicio`} className="justify-self-start">
              <Wordmark />
            </Link>
            <div className="flex items-center justify-between">
              <nav aria-label="Principal" className={cn("hidden gap-[18px] transition-opacity duration-300 md:flex", compact && "pointer-events-none opacity-0")}>
                {site.nav.main.map((l) => (
                  <Link key={l.href} href={l.href} className={cn("t-small u-link-in", pathname.startsWith(l.href) && "u-link")}>
                    {l.label}
                  </Link>
                ))}
              </nav>
              <div className="ml-auto flex items-center gap-[18px]">
                <Link href={site.nav.cta.href} className="t-small u-link hidden md:inline">
                  {site.nav.cta.label}
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-expanded={open}
                  aria-controls="site-menu"
                  className={cn("t-small u-link transition-opacity duration-300 md:text-[14px]", !compact && "md:hidden", "text-[17px]")}
                >
                  {site.nav.menuLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <button aria-label={site.nav.closeLabel} className="absolute inset-0 bg-night/40 backdrop-blur-md" onClick={() => setOpen(false)} />
            <motion.aside
              id="site-menu"
              role="dialog"
              aria-modal="true"
              aria-label={site.nav.menuLabel}
              className="absolute right-[10px] top-[10px] bottom-[10px] flex w-[calc(100%-20px)] flex-col overflow-hidden rounded-[8px] bg-paper text-ink md:w-[430px]"
              initial={{ x: "104%" }}
              animate={{ x: 0 }}
              exit={{ x: "104%" }}
              transition={{ duration: 0.7, ease: [0.65, 0.05, 0.36, 1] }}
            >
              <div className="flex items-center justify-between px-[14px] pt-[16px]">
                <Wordmark className="text-[19px]" />
                <button onClick={() => setOpen(false)} className="t-small u-link">{site.nav.closeLabel}</button>
              </div>
              <nav aria-label="Menú" className="mt-[12vh] px-[14px]">
                {site.nav.menu.map((l, i) => (
                  <motion.div key={l.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}>
                    <Link href={l.href} onClick={() => setOpen(false)} className="group flex items-end justify-between border-b border-line py-[6px] font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.02em] transition-colors hover:text-accent">
                      {l.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mt-auto" onClick={() => setOpen(false)}>
                <div className="px-[14px] pb-[14px] t-small text-muted">
                  <a href={`mailto:${site.contact.email}`} className="u-link-in">{site.contact.email}</a>
                  <br />
                  <span>{site.contact.phone}</span>
                </div>
                <BlockButton href={site.nav.cta.href} variant="accent" className="h-[50px] rounded-none px-[10px]">{site.nav.cta.label}</BlockButton>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
