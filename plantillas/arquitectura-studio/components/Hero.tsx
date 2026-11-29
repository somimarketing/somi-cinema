"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site.config";
import AnimatedTitle from "./AnimatedTitle";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Hero() {
  const { hero } = site;
  const root = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(media.current, { scale: 1.14 }, { scale: 1, duration: 2.6, ease: "expo.out" });
        gsap.to(".hero-parallax", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-copy", {
          yPercent: -30,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.from(".hero-fade", { opacity: 0, y: 16, duration: 1.2, ease: "expo.out", delay: 0.9, stagger: 0.08 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink text-[#f4f1ec]">
      <div className="hero-parallax absolute inset-0">
        <div ref={media} className="absolute inset-0 origin-[50%_60%]">
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_45%]"
          />
        </div>
      </div>
      {/* Gradientes para legibilidad: arriba (menú) y abajo (titular) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

      <div className="hero-copy wrap relative flex h-full flex-col justify-end pb-8 md:pb-12">
        <AnimatedTitle
          as="h1"
          trigger="load"
          baseDelay={0.35}
          lines={hero.title}
          className="display max-w-[14ch] text-[clamp(3.25rem,10.2vw,10.5rem)]"
        />
        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-white/25 pt-5 md:mt-12 md:grid-cols-12 md:gap-8">
          <p className="hero-fade lead max-w-[38ch] text-white/85 md:col-span-5">{hero.lead}</p>
          <p className="hero-fade label !text-white/70 md:col-span-4 md:col-start-7 md:self-end">{hero.location}</p>
          <a
            href="#estudio"
            className="hero-fade label !text-white/70 hidden md:col-span-2 md:col-start-11 md:flex md:items-end md:justify-end"
          >
            <span className="link-line">{hero.scrollLabel}</span>
            <span aria-hidden className="ml-2">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
