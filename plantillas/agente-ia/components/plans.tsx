"use client";

import { motion, useReducedMotion } from "motion/react";
import site from "@/content/site.config";
import { isDato } from "@/lib/rich";
import RiseHeading from "./rise-heading";

const EASE = [0.16, 1, 0.3, 1] as const;

function Check({ className = "" }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className={`mt-[5px] shrink-0 ${className}`}>
      <path d="m2.5 7.4 2.8 2.8 6.2-6.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Plans() {
  const p = site.plans;
  const reduce = useReducedMotion();
  return (
    <section id="planes" className="relative bg-paper py-24 text-ink md:py-36">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-3 lg:pt-4">{p.label}</p>
          <div className="lg:col-span-9">
            <RiseHeading text={p.title} className="t-h2 max-w-[14ch]" />
            <p className="t-lead mt-6 max-w-[34rem] text-ink/60">{p.lead}</p>
          </div>
        </div>

        <div className="mt-14 grid gap-3 md:mt-20 lg:grid-cols-3">
          {p.items.map((it, i) => {
            const dark = it.featured;
            return (
              <motion.article
                key={it.name}
                initial={reduce ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.9, ease: EASE, delay: i * 0.08 }}
                className={`relative flex flex-col rounded-[18px] p-7 md:p-9 ${dark ? "bg-night text-bone shadow-[0_40px_80px_-40px_rgba(11,11,10,.6)]" : "bg-[#EAE6DC] text-ink"}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[22px] font-medium tracking-[-0.02em]">{it.name}</h3>
                  {"badge" in it && it.badge && <span className="rounded-[6px] bg-signal px-2 py-1 text-[12px] font-medium text-night">{it.badge}</span>}
                </div>
                <p className={`mt-2 min-h-[3em] text-[15px] leading-[1.5] ${dark ? "text-bone/60" : "text-ink/65"}`}>{it.for}</p>
                <div className="mt-10 flex items-baseline gap-2">
                  <span className={`font-display font-medium tracking-[-0.05em] ${isDato(it.price) ? "text-[44px]" : "text-[64px]"} leading-none`}>
                    {isDato(it.price) ? it.price : `$${it.price}`}
                  </span>
                  <span className={`text-[14px] ${dark ? "text-bone/60" : "text-ink/65"}`}>{p.currency} {p.period}</span>
                </div>
                <ul className={`mt-8 flex flex-1 flex-col gap-3 border-t pt-7 text-[15px] ${dark ? "border-bone/10" : "border-ink/10"}`}>
                  {it.features.map((f) => (
                    <li key={f} className="flex gap-3"><Check className={dark ? "text-signal" : "text-ink/50"} /><span>{f}</span></li>
                  ))}
                </ul>
                <a href="#contacto" className={`btn mt-10 w-full justify-center ${dark ? "btn-signal" : "btn-ink"}`}>{it.cta}</a>
              </motion.article>
            );
          })}
        </div>
        <p className="mt-6 text-[13px] text-ink/60">{p.footnote}</p>
      </div>
    </section>
  );
}
