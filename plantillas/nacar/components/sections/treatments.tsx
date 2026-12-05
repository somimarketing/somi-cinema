"use client";
import { useEffect, useRef, useState } from "react";
import NextImage from "next/image";
import { gsap } from "gsap";
import site from "@/content/site.config";
import { waLink } from "@/lib/wa";
import Split from "@/components/motion/split";
import { Arrow, Dato, Img, Label, WhatsAppGlyph } from "@/components/ui";

/**
 * Índice de tratamientos. Escritorio: al pasar el cursor, un arco con la
 * foto del tratamiento sigue al puntero. Al tocar una fila se abre el
 * detalle con un enlace de WhatsApp prellenado con ese tratamiento.
 */
export default function Treatments() {
  const t = site.treatments;
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  // Las fotos de la vista previa se montan cuando la lista se acerca a la pantalla, no en la primera carga.
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setArmed(true); io.disconnect(); } }, { rootMargin: "800px 0px" });
    io.observe(list);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || !preview.current || !listRef.current) return;
    const el = preview.current;
    const xTo = gsap.quickTo(el, "x", { duration: reduce ? 0 : 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: reduce ? 0 : 0.7, ease: "power3.out" });
    const rTo = gsap.quickTo(el, "rotate", { duration: 0.9, ease: "power3.out" });
    let lastX = 0;
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (!reduce) rTo(Math.max(-6, Math.min(6, (e.clientX - lastX) * 0.35)));
      lastX = e.clientX;
    };
    const list = listRef.current;
    const leave = () => setHover(null);
    list.addEventListener("pointermove", move);
    list.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => { list.removeEventListener("pointermove", move); list.removeEventListener("pointerleave", leave); window.removeEventListener("blur", leave); };
  }, []);

  const groups = (["dental", "skin"] as const).map((g) => ({ key: g, label: t.groups[g], items: t.items.map((it, i) => ({ ...it, i })).filter((it) => it.group === g) }));

  const order = groups.flatMap((g) => g.items.map((x) => x.i));

  return (
    <section id="tratamientos" className="gx relative scroll-mt-[var(--header-h)] border-t border-line pb-28 pt-20 md:pb-40 md:pt-28" aria-label={t.label}>
      <div className="grid grid-cols-12 gap-x-5 gap-y-8">
        <div className="col-span-12 md:col-span-3"><Label index="02">{t.label}</Label></div>
        <div className="col-span-12 md:col-span-9">
          <Split className="t-display" parts={[{ t: t.title, br: true }, { t: t.titleAccent, it: true }]} />
          <p data-rise className="t-body mt-8 max-w-[46ch] text-muted">{t.intro}</p>
        </div>
      </div>

      <div ref={listRef} className="mt-16 md:mt-24">
        {groups.map((g) => (
          <div key={g.key} className="mb-14 last:mb-0">
            <div className="grid grid-cols-12 gap-x-5 pb-4">
              <p className="t-label col-span-12 text-muted md:col-span-9 md:col-start-4">{g.label}</p>
            </div>
            <ul className="border-t border-line">
              {g.items.map((it) => {
                const idx = it.i;
                const isOpen = open === idx;
                const num = String(order.indexOf(idx) + 1).padStart(2, "0");
                return (
                  <li key={it.name} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : idx)}
                      onPointerEnter={() => setHover(idx)}
                      onFocus={() => setHover(null)}
                      id={`trat-btn-${idx}`}
                      aria-expanded={isOpen}
                      aria-controls={`trat-${idx}`}
                      className="group grid w-full grid-cols-12 items-baseline gap-x-5 py-6 text-left md:py-8"
                    >
                      <span className="t-num col-span-2 text-[17px] text-muted md:col-span-1 md:col-start-3 md:text-[19px]">{num}</span>
                      <span className="col-span-8 md:col-span-4">
                        <span className="t-h3 block transition-[transform,color] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2 md:group-hover:translate-x-3">{it.name}</span>
                      </span>
                      <span className="t-small col-span-10 col-start-3 mt-2 text-muted md:col-span-3 md:col-start-8 md:mt-0">{it.summary}</span>
                      <span className="col-span-2 col-start-11 row-start-1 flex justify-end self-center md:col-span-1 md:col-start-12 md:row-start-auto">
                        <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition-[background-color,border-color,color] duration-500 group-hover:border-ink ${isOpen ? "border-ink bg-ink text-porcelain" : ""}`}>
                          <span className="absolute h-px w-3 bg-current" />
                          <span className={`absolute h-3 w-px bg-current transition-transform duration-500 ${isOpen ? "scale-y-0" : ""}`} />
                        </span>
                      </span>
                    </button>
                    <div
                      id={`trat-${idx}`}
                      role="region"
                      aria-labelledby={`trat-btn-${idx}`}
                      className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-in-out-soft)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <div className="overflow-hidden">
                        <div className="grid grid-cols-12 gap-x-5 pb-10">
                          <div className="col-span-12 mb-6 md:hidden">
                            <Img photo={it.image} className="aspect-[4/3] rounded-t-[999px]" sizes="100vw" />
                          </div>
                          <div className="col-span-12 md:col-span-6 md:col-start-4">
                            <p className="t-body max-w-[52ch] text-ink/85"><Dato text={it.detail} /></p>
                            <a
                              href={waLink(`Hola, me gustaría información sobre ${it.name.toLowerCase()}.`)}
                              target="_blank"
                              rel="noopener"
                              tabIndex={isOpen ? 0 : -1}
                              className="t-small mt-6 inline-flex items-center gap-3 font-medium"
                            >
                              <WhatsAppGlyph className="text-accent" />
                              <span className="u-link">{t.askLabel}</span>
                              <Arrow />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Vista previa que sigue al cursor (solo puntero fino) */}
      <div
        ref={preview}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 hidden md:block"
      >
        <div
          className="relative -ml-[150px] -mt-[200px] h-[400px] w-[300px] overflow-hidden rounded-t-[999px] transition-[clip-path,opacity] duration-700 ease-[var(--ease-out-expo)]"
          style={{ clipPath: hover !== null ? "inset(0 0 0 0)" : "inset(100% 0 0 0)", opacity: hover !== null ? 1 : 0 }}
        >
          {armed && t.items.map((it, i) => (
            <NextImage
              key={it.name}
              src={it.image.src}
              alt=""
              fill
              sizes="300px"
              className="object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]"
              style={{ objectPosition: it.image.focus, opacity: hover === i ? 1 : 0, transform: hover === i ? "scale(1)" : "scale(1.08)" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
