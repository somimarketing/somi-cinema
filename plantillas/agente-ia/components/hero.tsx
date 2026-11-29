"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import site, { href } from "@/content/site.config";
import AgentOrb from "./agent-orb";
import ChatDemo from "./chat-demo";
import LocalClock from "./local-clock";
import RiseHeading from "./rise-heading";

export default function Hero() {
  const h = site.hero;
  const c = site.theme.colors;
  const [speaking, setSpeaking] = useState(false);
  const onSpeaking = useCallback((v: boolean) => setSpeaking(v), []);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-h='status']", { opacity: 0, y: 12, duration: 0.9 }, 0.1)
        .from("[data-h='lead']", { opacity: 0, y: 20, duration: 1.1 }, 0.55)
        .from("[data-h='cta'] > *", { opacity: 0, y: 16, duration: 1, stagger: 0.08 }, 0.7)
        .from("[data-h='channels'] > *", { opacity: 0, duration: 0.8, stagger: 0.06 }, 0.9)
        .from("[data-h='orb']", { opacity: 0, scale: 0.7, duration: 2.2 }, 0.0)
        .from("[data-h='phone']", { opacity: 0, y: 80, rotate: 3, duration: 1.6 }, 0.35);
      // Parallax suave al salir
      gsap.to("[data-h='orb']", { yPercent: 18, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to("[data-h='phone']", { yPercent: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="inicio" ref={root} className="grain relative overflow-hidden pt-[calc(var(--nav-h)+28px)] lg:min-h-[100svh] lg:pt-[var(--nav-h)]">
      <div className="wrap relative grid items-center gap-y-14 pb-16 lg:min-h-[calc(100svh-var(--nav-h))] lg:grid-cols-12 lg:gap-x-8 lg:pb-10">
        <div className="relative z-10 lg:col-span-7">
          <p data-h="status" className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-bone/55 md:mb-9">
            <span className="inline-flex items-center gap-2 text-bone">
              <span className="live-dot h-2 w-2 rounded-full bg-live" />
              {h.status}
            </span>
            <span className="hidden h-3 w-px bg-bone/20 sm:block" />
            <LocalClock template={h.clock} />
          </p>
          <RiseHeading text={h.title} as="h1" immediate delay={0.15} className="t-hero max-w-[11ch] text-bone" />
          <p data-h="lead" className="t-lead mt-7 max-w-[34rem] text-bone/65 md:mt-9">{h.lead}</p>
          <div data-h="cta" className="mt-8 flex flex-wrap gap-3 md:mt-10">
            <a href={href(h.primary.href)} className="btn btn-signal" target={href(h.primary.href).startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              {h.primary.label}
              <svg className="arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" /></svg>
            </a>
            <a href={h.secondary.href} className="btn btn-line">{h.secondary.label}</a>
          </div>
          <ul data-h="channels" className="mt-12 hidden flex-wrap sm:flex gap-x-6 gap-y-2 border-t hairline pt-5 text-[13px] text-bone/45 md:mt-16" aria-label="Canales">
            {h.channels.map((ch) => (
              <li key={ch} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-signal" />{ch}</li>
            ))}
          </ul>
        </div>

        <div className="relative lg:col-span-5">
          <div data-h="orb" className="pointer-events-none absolute left-1/2 top-[44%] aspect-square w-[150%] max-w-[880px] -translate-x-1/2 -translate-y-1/2 lg:left-[58%] lg:w-[170%]">
            <AgentOrb className="h-full w-full" energy={speaking ? 1 : 0} deep={c.ember} body={c.signal} radius={0.27} />
          </div>
          <div data-h="phone" className="relative mx-auto w-full max-w-[350px] lg:ml-auto lg:mr-[8%]">
            <ChatDemo onSpeaking={onSpeaking} />
          </div>
        </div>
      </div>
    </section>
  );
}
