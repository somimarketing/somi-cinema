"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import site from "@/content/site.config";
import { Bubble } from "./chat-demo";
import RiseHeading from "./rise-heading";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Cases() {
  const c = site.cases;
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const id = setInterval(() => setActive((a) => (a + 1) % c.items.length), 5200);
    return () => clearInterval(id);
  }, [auto, inView, reduce, c.items.length]);

  const choose = (i: number) => { setActive(i); setAuto(false); };
  const item = c.items[active];

  return (
    <section id="casos" className="relative bg-paper py-24 text-ink md:py-36">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-3 lg:pt-4">{c.label}</p>
          <div className="lg:col-span-9">
            <RiseHeading text={c.title} className="t-h2 max-w-[14ch]" />
            <p className="t-lead mt-6 max-w-[36rem] text-ink/60">{c.lead}</p>
          </div>
        </div>

        {/* Escritorio */}
        <div ref={ref} className="mt-16 hidden gap-8 md:mt-24 lg:grid lg:grid-cols-12">
          <ol className="lg:col-span-5" role="tablist" aria-label={c.label}>
            {c.items.map((it, i) => {
              const on = i === active;
              return (
                <li key={it.name} role="presentation" className="border-t hairline-ink last:border-b">
                  <button
                    role="tab"
                    aria-selected={on}
                    onClick={() => choose(i)}
                    onMouseEnter={() => choose(i)}
                    className="group grid w-full grid-cols-[48px_1fr] items-baseline py-6 text-left"
                  >
                    <span className={`font-mono text-[12px] transition-colors duration-500 ${on ? "text-ember" : "text-ink/60"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className={`block font-display text-[clamp(28px,2.6vw,42px)] font-medium leading-none tracking-[-0.04em] transition-colors duration-500 ${on ? "text-ink" : "text-ink/50 group-hover:text-ink/75"}`}>
                        {it.name}
                      </span>
                      <motion.span
                        initial={false}
                        animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                        transition={{ duration: 0.6, ease: EASE }}
                        className="block overflow-hidden"
                      >
                        <span className="block max-w-[26rem] pt-3 text-[15px] leading-[1.55] text-ink/60">{it.does}</span>
                      </motion.span>
                      {on && auto && inView && !reduce && (
                        <span className="mt-4 block h-px w-full overflow-hidden bg-ink/10">
                          <motion.span key={active} className="block h-full origin-left bg-ink/60" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 5.2, ease: "linear" }} />
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-ink">
              <AnimatePresence initial={false}>
                <motion.div
                  key={active}
                  className="absolute inset-0"
                  initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.12 }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
                  exit={{ opacity: 1, transition: { duration: 1.1 } }}
                  transition={{ duration: 1.1, ease: EASE }}
                >
                  <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover [filter:saturate(.85)_contrast(1.04)]" />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,10,0)_45%,rgba(11,11,10,.75))]" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-x-5 bottom-5 md:inset-x-7 md:bottom-7">
                <AnimatePresence mode="wait">
                  <motion.div key={active} className="flex max-w-[380px] flex-col gap-2" exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}>
                    {item.chat.map((l, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.45 + i * 0.6 }}>
                        <Bubble line={l} compact />
                      </motion.div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <p className="mt-3 text-right text-[11px] text-ink/60">Foto: {item.image.credit}</p>
          </div>
        </div>

        {/* Móvil y tableta */}
        <div className="mt-14 flex flex-col gap-12 lg:hidden">
          {c.items.map((it, i) => (
            <motion.article key={it.name} initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, ease: EASE }}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-ink sm:aspect-[16/11]">
                <Image src={it.image.src} alt={it.image.alt} fill sizes="100vw" className="object-cover [filter:saturate(.85)_contrast(1.04)]" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,10,0)_40%,rgba(11,11,10,.8))]" />
                <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2">
                  {it.chat.map((l, j) => <Bubble key={j} line={l} compact />)}
                </div>
              </div>
              <div className="mt-5 grid grid-cols-[40px_1fr]">
                <span className="pt-2 font-mono text-[12px] text-ember">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-[30px] font-medium leading-none tracking-[-0.04em]">{it.name}</h3>
                  <p className="mt-2 text-[15px] leading-[1.55] text-ink/60">{it.does}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
