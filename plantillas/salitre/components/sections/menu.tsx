"use client";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { site, type SiteImage } from "@/content/site.config";
import SplitRise from "@/components/motion/split-rise";

/**
 * La carta, impresa sobre papel. En escritorio, al pasar sobre un platillo
 * aparece su foto siguiendo el cursor; en móvil se muestra una miniatura.
 */
export default function Menu() {
  const { menu } = site;
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  const [img, setImg] = useState<SiteImage | null>(null);
  const section = menu.sections[tab];

  // El papel crece desde una tarjeta hasta ocupar todo el ancho
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: "inset(0% 6% 0% 6% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 25%", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  // Entrada escalonada de los platillos al cambiar de sección
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul || prefersReducedMotion()) return;
    const rows = ul.querySelectorAll(".dish-row");
    const t = gsap.fromTo(rows, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.06 });
    return () => {
      t.kill();
    };
  }, [tab]);

  // Vista previa que sigue al cursor con inercia
  useLayoutEffect(() => {
    const p = preview.current;
    if (!p || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(p, "x", { duration: 0.7, ease: "expo.out" });
    const yTo = gsap.quickTo(p, "y", { duration: 0.7, ease: "expo.out" });
    const rTo = gsap.quickTo(p, "rotate", { duration: 0.9, ease: "expo.out" });
    let lastX = 0;
    const move = (e: PointerEvent) => {
      xTo(e.clientX + 36);
      yTo(e.clientY - 120);
      rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4));
      lastX = e.clientX;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const show = (i: SiteImage | undefined) => {
    const p = preview.current;
    if (!p || !i || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setImg(i);
    gsap.to(p, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 0.7, ease: "expo.out", overwrite: "auto" });
  };
  const hide = () => {
    const p = preview.current;
    if (!p) return;
    gsap.to(p, { clipPath: "inset(50% 50% 50% 50%)", scale: 0.92, duration: 0.5, ease: "expo.inOut", overwrite: "auto" });
  };

  return (
    <section id="carta" ref={root} className="relative bg-salt text-ink" aria-labelledby="carta-title">
      <div className="wrap grid grid-cols-12 gap-x-6 py-[clamp(96px,14vh,180px)]">
        <div className="col-span-12 md:col-span-5">
          <div className="md:sticky md:top-28">
            <p className="label mb-8 text-ink/65">{menu.label}</p>
            <SplitRise id="carta-title" text={menu.title} className="display text-[clamp(60px,8.4vw,148px)] leading-[0.86] tracking-[-0.05em]" />
            <p className="mt-8 max-w-[34ch] text-[15px] leading-relaxed text-ink/70">{menu.intro}</p>

            <div role="tablist" aria-label="Secciones de la carta" className="-mx-[var(--gutter)] mt-12 flex gap-7 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:flex-col md:gap-1 md:overflow-visible md:px-0">
              {menu.sections.map((s, i) => (
                <button
                  key={s.id}
                  role="tab"
                  type="button"
                  id={`tab-${s.id}`}
                  aria-selected={tab === i}
                  aria-controls={`panel-${s.id}`}
                  onClick={() => setTab(i)}
                  className={`group flex shrink-0 items-baseline gap-3 text-left transition-colors duration-300 ${tab === i ? "text-ink" : "text-ink/50 hover:text-ink/75"}`}
                >
                  <span className={`hidden h-px bg-ember transition-all duration-500 [transition-timing-function:var(--ease-out)] md:inline-block ${tab === i ? "w-10" : "w-0 group-hover:w-4"}`} />
                  <span className={`display text-[24px] tracking-[-0.03em] md:text-[clamp(26px,2.4vw,38px)] ${tab === i ? "" : "font-normal"}`}>{s.title}</span>
                  <span className="text-[12px] tabular-nums text-ink/65">{String(s.dishes.length).padStart(2, "0")}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-12 mt-12 md:col-span-7 md:mt-[clamp(120px,16vh,220px)]">
          {/* El rol tabpanel va en un contenedor: puesto en el <ul> sus <li> dejaban de ser una lista. */}
          <div id={`panel-${section.id}`} role="tabpanel" aria-labelledby={`tab-${section.id}`}>
          <ul ref={list} onPointerLeave={hide} className="border-t border-ink/15">
            {section.dishes.map((d) => (
              <li
                key={d.name}
                className="dish-row group border-b border-ink/15"
                onPointerEnter={() => show(d.image)}
              >
                <div className="flex items-center gap-4 py-6 md:py-8">
                  {d.image && (
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden md:hidden">
                      <Image src={d.image.src} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-4">
                      <h3 className="display text-[clamp(24px,2.6vw,42px)] leading-[1] tracking-[-0.03em] transition-transform duration-700 [transition-timing-function:var(--ease-out)] md:group-hover:translate-x-3">
                        <span>{d.name}</span>
                      </h3>
                      <span className="mb-[0.45em] hidden h-px flex-1 border-b border-dotted border-ink/35 sm:block" aria-hidden="true" />
                      <span className="ml-auto shrink-0 text-[14px] tabular-nums text-ink/80 sm:ml-0">{d.price}</span>
                    </div>
                    <p className="mt-2 text-[14px] leading-snug text-ink/60 transition-transform duration-700 [transition-timing-function:var(--ease-out)] md:group-hover:translate-x-3">{d.note}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          </div>
          {section.legend && <p className="mt-6 text-[13px] text-ink/70">{section.legend}</p>}
          <div className="mt-10 flex flex-col gap-4 text-[13px] text-ink/60 sm:flex-row sm:items-center sm:justify-between">
            <p>{menu.footnote}</p>
            {menu.pdf.href ? (
              <a href={menu.pdf.href} className="link-draw w-fit text-ink">{menu.pdf.label} ↓</a>
            ) : (
              <p>{menu.pdf.label}</p>
            )}
          </div>
        </div>
      </div>

      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[340px] w-[260px] overflow-hidden md:block"
        style={{ clipPath: "inset(50% 50% 50% 50%)" }}
      >
        {img && <Image key={img.src} src={img.src} alt="" fill sizes="260px" className="object-cover" />}
      </div>
    </section>
  );
}
