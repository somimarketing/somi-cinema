"use client";
import { useRef } from "react";
import site from "@/content/site.config";
import { SquareArrow } from "@/components/nav";
import { helixAttr } from "@/lib/helix-pose";
import { gsap } from "@/lib/gsap";
import { useIsoLayoutEffect } from "@/lib/use-isomorphic-layout-effect";

/** "Elige una oficina" con filtros + footer negro con el logotipo gigante espaciado. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const { offices, footer, brand } = site;
  const letters = brand.wordmark;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-foot-letter]", {
          yPercent: 105, ease: "power3.out", stagger: 0.06,
          scrollTrigger: { trigger: "[data-foot]", start: "top 80%", end: "top 15%", scrub: true },
        });
        gsap.from("[data-foot-between]", {
          opacity: 0, ease: "none",
          scrollTrigger: { trigger: "[data-foot]", start: "top 40%", end: "top 10%", scrub: true },
        });
      });
      return () => mm.revert();
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={root} className="relative z-20 overflow-x-clip">
      <section id={offices.id} className="relative px-[var(--gutter)] pb-[var(--gutter)] pt-[calc(var(--nav-h)+var(--gutter))]" {...helixAttr({ x: 0, y: 4.2, s: 0.75, rx: 1.2, rz: 0.2 })}>
        <h2 className="display split-xl grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <span data-split-in="left" className="block">{offices.headline[0]}</span>
          <span className="order-last flex flex-col gap-2 md:order-none md:flex-row md:self-start">
            {offices.filters.map((f) => (
              <a
                key={f.label}
                href={f.href}
                {...(f.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                className={`label flex h-[46px] w-full items-start justify-between rounded-[2px] p-2 md:w-[clamp(180px,16vw,320px)] ${f.primary ? "bg-ink text-paper" : "bg-fog text-ink"} transition-opacity hover:opacity-80`}
              >
                <span>{f.label}</span>
                <SquareArrow className="self-end" />
              </a>
            ))}
          </span>
          <span data-split-in="right" className="block md:text-right">{offices.headline[1]}</span>
        </h2>
      </section>

      <div data-foot data-nav="dark" className="relative flex min-h-[100svh] flex-col justify-between bg-night px-[var(--gutter)] pb-[var(--gutter)] pt-[calc(var(--nav-h)+var(--gutter))] text-paper">
        <div />
        <div className="flex items-center justify-between" aria-label={brand.name}>
          {letters.map((l, i) => (
            <div key={i} className="contents">
              <span className="block overflow-hidden">
                <span data-foot-letter className="wordmark-letter block pb-[0.02em]">{l}</span>
              </span>
              {i < letters.length - 1 && (
                <span data-foot-between className="label hidden max-w-[16ch] text-center text-white/55 md:block">
                  {footer.between[i] ?? ""}
                </span>
              )}
            </div>
          ))}
        </div>
        <div>
          <ul className="label mb-3 grid grid-cols-2 gap-y-1 text-white/55 md:hidden">
            {footer.between.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <div className="flex flex-col gap-3 border-t border-white/15 pt-3 md:flex-row md:items-center md:justify-between">
            <ul className="label flex flex-wrap gap-x-6 gap-y-1">
              {footer.links.map((l) => (
                <li key={l.label}>
                  {/* Sin URL (href vacío) se muestra como texto, no como un enlace que no lleva a ningún lado. */}
                  {l.href ? <a className="text-white/70 transition-colors hover:text-white" href={l.href}>{l.label}</a> : <span className="text-white/70">{l.label}</span>}
                </li>
              ))}
            </ul>
            <p className="label text-white/55">{footer.legal}</p>
            <a className="label text-white/55 hover:text-white" href={footer.credit.href}>{footer.credit.label}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
