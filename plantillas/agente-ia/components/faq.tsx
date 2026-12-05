"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import site, { href } from "@/content/site.config";
import RiseHeading from "./rise-heading";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Faq() {
  const f = site.faq;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="preguntas" className="relative bg-paper pb-28 text-ink md:pb-40">
      <div className="wrap grid gap-12 border-t hairline-ink pt-24 md:pt-32 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="label mb-6">{f.label}</p>
          <RiseHeading text={f.title} className="t-h2 max-w-[10ch]" />
          <p className="mt-8 max-w-[20rem] text-[15px] leading-[1.55] text-ink/60">{f.contact}</p>
          <a href={href("WHATSAPP")} target="_blank" rel="noreferrer" className="btn btn-line-ink mt-5">Escribir por WhatsApp</a>
        </div>
        <ul className="lg:col-span-7 lg:col-start-6">
          {f.items.map((it, i) => {
            const on = open === i;
            return (
              <li key={it.q} className="border-b hairline-ink first:border-t">
                <h3>
                  <button
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                    aria-expanded={on}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(on ? null : i)}
                  >
                    <span className="font-display text-[clamp(19px,1.6vw,24px)] font-medium tracking-[-0.02em]">{it.q}</span>
                    <span className="relative h-4 w-4 shrink-0" aria-hidden>
                      <span className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-current" />
                      <span className={`absolute left-1/2 top-0 h-4 w-[1.5px] -translate-x-1/2 bg-current transition-transform duration-500 ${on ? "scale-y-0" : ""}`} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.55, ease: EASE }} className="overflow-hidden">
                      <p className="max-w-[40rem] pb-7 text-[16px] leading-[1.6] text-ink/60">{it.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
