"use client";
import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { SiteImage } from "@/content/site.config";

type Props = {
  image: SiteImage;
  className?: string;
  /** Cuánto se mueve la foto dentro del marco, en porcentaje. */
  amount?: number;
  sizes?: string;
  priority?: boolean;
  /** Revela la foto con una cortina al entrar en pantalla. */
  curtain?: boolean;
};

/** Foto dentro de un marco fijo que se desplaza más lento que la página. */
export default function ParallaxImage({ image, className = "", amount = 12, sizes = "100vw", priority, curtain }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!frame.current || !inner.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const shift = () => ((frame.current?.offsetHeight ?? 0) * amount) / 200;
      gsap.fromTo(
        inner.current,
        { y: () => -shift() },
        { y: () => shift(), ease: "none", scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } },
      );
      if (curtain) {
        gsap.fromTo(
          frame.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: frame.current, start: "top 85%", once: true } },
        );
      }
    }, frame);
    return () => ctx.revert();
  }, [amount, curtain]);

  return (
    <div ref={frame} className={`${/\babsolute\b/.test(className) ? "" : "relative"} overflow-hidden ${className}`}>
      <div ref={inner} className="absolute inset-x-0" style={{ top: `-${amount / 2 + 1}%`, bottom: `-${amount / 2 + 1}%` }}>
        <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    </div>
  );
}
