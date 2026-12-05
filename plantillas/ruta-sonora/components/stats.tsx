"use client";
import { useEffect, useRef } from "react";
import { site } from "@/content/site.config";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Stats() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-stat]");
      items.forEach((it, i) => {
        const v = it.querySelector<HTMLElement>("[data-v]")!;
        const raw = v.dataset.v!;
        const n = parseInt(raw, 10);
        const pure = /^\d+$/.test(raw);
        gsap.from(it, { y: 40, opacity: 0, duration: 1.1, ease: "power3.out", delay: i * 0.08, scrollTrigger: { trigger: root.current, start: "top 75%" } });
        if (pure && !prefersReducedMotion()) {
          const o = { n: 0 };
          gsap.to(o, { n, duration: 1.8, ease: "power2.out", delay: 0.15 + i * 0.08, scrollTrigger: { trigger: root.current, start: "top 75%" }, onUpdate: () => { v.textContent = String(Math.round(o.n)); } });
        }
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="bg-caliche text-ink wrap pb-[16vh]">
      <ul className="grid grid-cols-2 lg:grid-cols-4 border-t border-ink/15">
        {site.stats.map((s, i) => (
          <li key={i} data-stat className={`pt-6 pb-8 pr-4 ${i % 2 ? "pl-4 lg:pl-6 border-l border-ink/15" : "lg:pl-6 lg:first:pl-0"} ${i > 0 ? "lg:border-l lg:border-ink/15" : ""} ${i > 1 ? "border-t border-ink/15 lg:border-t-0" : ""}`}>
            <div className="label text-ink/70 mb-8 lg:mb-14">0{i + 1}</div>
            <div className="display num text-[clamp(56px,8vw,128px)] leading-[0.8] tracking-[-0.05em]">
              <span data-v={s.value}>{s.value}</span>
            </div>
            <div className="mt-4 text-[17px] leading-[1.45]">
              <span className="font-medium">{s.unit}</span>
              <span className="block text-ink/70">{s.label}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
