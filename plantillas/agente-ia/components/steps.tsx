"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import site from "@/content/site.config";
import RiseHeading from "./rise-heading";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Steps() {
  const s = site.steps;
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.fromTo("[data-bar]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-list]", start: "top 60%", end: "bottom 60%", scrub: true } });
      }
      const n = s.items.length;
      ScrollTrigger.create({
        trigger: "[data-list]", start: "top 60%", end: "bottom 60%",
        onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n))),
        onLeaveBack: () => setActive(0),
      });
    }, el);
    return () => ctx.revert();
  }, [s.items.length]);

  return (
    <section id="como-funciona" className="relative bg-paper py-24 text-ink md:py-36">
      <div ref={ref} className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+48px)]">
            <p className="label mb-6">{s.label}</p>
            <RiseHeading text={s.title} className="t-h2 max-w-[12ch]" />
            <div className="mt-12 hidden items-end gap-4 lg:flex" aria-hidden>
              <span className="relative block h-[clamp(120px,12vw,190px)] w-[1.25em] overflow-hidden font-display text-[clamp(120px,12vw,190px)] font-medium leading-none tracking-[-0.06em] text-signal">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span key={active} className="absolute inset-0" initial={{ y: "100%" }} animate={{ y: "0%" }} exit={{ y: "-100%" }} transition={{ duration: 0.8, ease: EASE }}>
                    {String(active + 1).padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="mb-4 font-mono text-[13px] text-ink/60">/ {String(s.items.length).padStart(2, "0")}</span>
            </div>
          </div>
        </div>

        <div data-list className="relative lg:col-span-6 lg:col-start-7">
          <span className="absolute bottom-0 left-0 top-0 w-px bg-ink/10" aria-hidden />
          <span data-bar className="absolute bottom-0 left-0 top-0 w-px origin-top bg-signal" aria-hidden />
          <ol>
            {s.items.map((it, i) => (
              <li key={it.title} data-step className="relative py-10 pl-8 md:pl-12 lg:min-h-[44vh] lg:py-14">
                <span className={`absolute left-[-4px] top-[3.3rem] h-[9px] w-[9px] rounded-full border transition-colors duration-500 lg:top-[4.35rem] ${i <= active ? "border-signal bg-signal" : "border-ink/25 bg-paper"}`} aria-hidden />
                <p className="font-mono text-[12px] text-ink/60 lg:hidden">{String(i + 1).padStart(2, "0")}</p>
                <h3 className={`mt-2 font-display text-[clamp(28px,2.8vw,44px)] font-medium leading-[1.02] tracking-[-0.04em] transition-colors duration-500 lg:mt-0 ${i === active ? "text-ink" : "lg:text-ink/50"}`}>{it.title}</h3>
                <p className={`mt-4 max-w-[30rem] text-[16px] leading-[1.6] transition-colors duration-500 ${i === active ? "text-ink/65" : "text-ink/65 lg:text-ink/60"}`}>{it.text}</p>
              </li>
            ))}
          </ol>
          <p className="pl-8 pt-4 text-[13px] text-ink/60 md:pl-12">{s.note}</p>
        </div>
      </div>
    </section>
  );
}
