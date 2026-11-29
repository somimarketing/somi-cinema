"use client";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import site from "@/content/site.config";
import { ArrowCircle } from "@/components/ui/arrow";
import { cn } from "@/lib/utils";

export default function ApproachSlider() {
  const a = site.home.approach;
  const [i, setI] = useState(0);
  const n = a.principles.length;
  const wrap = useRef<HTMLDivElement>(null);
  return (
    <div>
      <div ref={wrap} className="overflow-hidden">
        <motion.div className="flex gap-[10px]" animate={{ x: `calc(${-i} * (92% + 10px))` }} transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1] }}>
          {a.principles.map((p, k) => (
            <article key={p.title} className={cn("flex min-h-[260px] w-[92%] shrink-0 flex-col rounded-[8px] bg-mist transition-opacity duration-500", k !== i && "opacity-60")}>
              <div className="flex items-center justify-between border-b border-paper/80 px-[10px] py-[7px] t-small text-muted">
                <span>{String(k + 1).padStart(2, "0")}</span>
                <span className="size-[9px] rounded-full bg-line" />
              </div>
              <div className="grid flex-1 grid-cols-1 gap-4 p-[10px] md:grid-cols-2">
                <h3 className="t-h3 max-w-[16ch]">{p.title}</h3>
                <div className="t-small space-y-3 text-ink/85">{p.text.map((t) => <p key={t}>{t}</p>)}</div>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
      <div className="mt-[22px] flex gap-[10px]">
        <button onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0} aria-label={a.prevLabel}
          className="flex h-[50px] w-[30%] items-end rounded-[6px] bg-mist p-[9px] text-ink/60 transition-colors enabled:hover:bg-ink enabled:hover:text-paper disabled:opacity-60 [--arrow-ink:var(--c-mist)]">
          <ArrowCircle className="size-[18px] rotate-180" />
        </button>
        <button onClick={() => setI((v) => Math.min(n - 1, v + 1))} disabled={i === n - 1} aria-label={a.nextLabel}
          className="flex h-[50px] flex-1 items-end justify-end rounded-[6px] bg-pitch p-[9px] text-paper transition-colors enabled:hover:bg-accent disabled:opacity-40 [--arrow-ink:#000]">
          <ArrowCircle className="size-[18px]" />
        </button>
      </div>
    </div>
  );
}
