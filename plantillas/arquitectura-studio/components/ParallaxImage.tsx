"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { SiteImage } from "@/content/site.config";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Imagen con desplazamiento suave (parallax) dentro de su marco. */
export default function ParallaxImage({
  image,
  className = "",
  sizes = "100vw",
  amount = 12,
  priority = false,
  imgClassName = "",
}: {
  image: SiteImage;
  className?: string;
  sizes?: string;
  amount?: number;
  priority?: boolean;
  imgClassName?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          inner.current,
          { yPercent: -amount / 2 },
          {
            yPercent: amount / 2,
            ease: "none",
            scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={`relative overflow-hidden ${className}`}>
      <div ref={inner} className="absolute inset-x-0" style={{ top: `-${amount / 2 + 1}%`, bottom: `-${amount / 2 + 1}%` }}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover ${imgClassName}`}
        />
      </div>
    </div>
  );
}
