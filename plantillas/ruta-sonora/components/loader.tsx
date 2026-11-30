"use client";
import { useEffect, useRef } from "react";
import { site } from "@/content/site.config";
import map from "@/content/sonora-map.json";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** Loader: el trazo real de la ruta se dibuja mientras el odómetro sube. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    const done = () => {
      (window as unknown as { __rsReady?: boolean }).__rsReady = true;
      window.dispatchEvent(new Event("rs:ready"));
    };
    if (prefersReducedMotion()) { el.style.display = "none"; done(); return; }
    window.scrollTo(0, 0);
    window.__lenis?.stop();
    const paths = Array.from(el.querySelectorAll<SVGPathElement>("[data-leg]"));
    const lens = paths.map((p) => p.getTotalLength());
    const total = lens.reduce((a, b) => a + b, 0);
    paths.forEach((p, i) => { p.style.strokeDasharray = `${lens[i]}`; p.style.strokeDashoffset = `${lens[i]}`; });
    const state = { d: 0 };
    const dots = el.querySelectorAll<SVGCircleElement>("[data-dot]");
    const tl = gsap.timeline({ delay: 0.25 });
    tl.fromTo(el.querySelector("[data-map]"), { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" }, 0)
      .to(state, {
        d: total,
        duration: 2.1,
        ease: "power2.inOut",
        onUpdate: () => {
          let rest = state.d;
          paths.forEach((p, i) => {
            const v = Math.max(0, Math.min(lens[i], rest));
            p.style.strokeDashoffset = `${lens[i] - v}`;
            if (v > 0) dots[i]?.setAttribute("opacity", "1");
            rest -= lens[i];
          });
          if (rest >= 0) dots[dots.length - 1]?.setAttribute("opacity", "1");
          if (num.current) num.current.textContent = String(Math.round((state.d / total) * site.loader.total)).padStart(3, "0");
        },
      }, 0.2)
      .to(el.querySelector("[data-inner]"), { opacity: 0, y: -30, duration: 0.6, ease: "power2.in" }, "+=0.25")
      .fromTo(el, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.0, ease: "expo.inOut", onStart: done }, "-=0.15")
      .set(el, { display: "none" })
      .add(() => window.__lenis?.start());
    return () => {
      tl.kill();
      gsap.set([el, el.querySelector("[data-inner]")], { clearProps: "all" });
      window.__lenis?.start();
    };
  }, []);

  const pts = Object.values(map.points) as number[][];
  return (
    <div ref={root} className="rs-loader fixed inset-0 z-[80] bg-ink text-caliche" style={{ clipPath: "inset(0 0 0% 0)" }}>
      <div data-inner className="absolute inset-0 grid place-items-center">
        <svg data-map viewBox="200 260 780 680" className="w-[min(82vw,560px)] h-auto" aria-hidden>
          <path d={map.sonora} fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          {map.legs.map((l, i) => (
            <path key={i} data-leg d={l.d} fill="none" stroke="var(--ocotillo)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {pts.map(([x, y], i) => (
            <circle key={i} data-dot cx={x} cy={y} r="4.5" fill="var(--caliche)" opacity="0" />
          ))}
        </svg>
        <div className="absolute bottom-[8vh] wrap inset-x-0 flex items-end justify-between">
          <span className="label text-caliche/70">{site.loader.label}</span>
          <span className="display num text-[clamp(64px,11vw,180px)] leading-[0.8]">
            <span ref={num}>000</span>
            <span className="label align-top ml-2 text-caliche/70">{site.loader.unit}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
