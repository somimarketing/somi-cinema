"use client";
import { useState } from "react";
import site from "@/content/site.config";
import Split from "@/components/motion/split";
import { Dato, Label } from "@/components/ui";

export default function Faq() {
  const f = site.faq;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="preguntas" className="gx relative scroll-mt-[var(--header-h)] pb-28 pt-24 md:pb-40 md:pt-36" aria-label={f.label}>
      <div className="grid grid-cols-12 gap-x-5 gap-y-12">
        <div className="col-span-12 md:col-span-3"><Label index="07">{f.label}</Label></div>
        <div className="col-span-12 md:col-span-4">
          <div className="md:sticky md:top-[calc(var(--header-h)+32px)]">
            <Split className="t-h2" parts={[{ t: f.title }]} />
          </div>
        </div>
        <ul className="col-span-12 border-t border-line md:col-span-5">
          {f.items.map((it, i) => {
            const isOpen = open === i;
            return (
              <li key={it.q} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    className="group flex w-full items-start justify-between gap-6 py-6 text-left"
                    aria-expanded={isOpen}
                    id={`faq-btn-${i}`}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className="font-display text-[22px] font-[350] leading-[1.15] tracking-[-0.015em] md:text-[24px]">{it.q}</span>
                    <span className="relative mt-2 grid h-4 w-4 shrink-0 place-items-center text-muted transition-colors group-hover:text-ink">
                      <span className="absolute h-px w-3.5 bg-current" />
                      <span className={`absolute h-3.5 w-px bg-current transition-transform duration-500 ${isOpen ? "scale-y-0" : ""}`} />
                    </span>
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-btn-${i}`} className={`grid transition-[grid-template-rows] duration-600 ease-[var(--ease-in-out-soft)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <p className="t-body max-w-[48ch] pb-7 text-muted"><Dato text={it.a} /></p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
