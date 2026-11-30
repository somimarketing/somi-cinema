"use client";
import { useEffect, useRef } from "react";
import { site } from "@/content/site.config";
import { maskLines } from "@/lib/rich";
import { gsap } from "@/lib/gsap";

export default function Tips() {
  const t = site.tips;
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-line]", { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from("[data-tip]", { y: 40, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: "[data-tips]", start: "top 80%" } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section id="antes" ref={root} className="bg-ink text-caliche wrap pt-[18vh] pb-[16vh]">
      <div className="grid md:grid-cols-12 gap-6">
        <div className="md:col-span-3 label text-caliche/70">{t.eyebrow}</div>
        <h2 className="md:col-span-9 display text-[clamp(48px,7vw,120px)] leading-[0.88]">{maskLines(t.title)}</h2>
      </div>
      <ul data-tips className="mt-[10vh] grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6">
        {t.items.map((it, i) => (
          <li key={it.title} data-tip className="border-t border-caliche/20 pt-6 pb-10">
            <div className="display num text-[56px] leading-none text-ocotillo font-light">{String(i + 1).padStart(2, "0")}</div>
            <div className="display text-[28px] mt-10 leading-none tracking-[-0.02em]">{it.title}</div>
            <p className="mt-3 text-[17px] leading-[1.5] text-caliche/75 max-w-[30ch]">{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
