"use client";

import VelocityRibbon from "@/components/motion/cinta-velocidad";
import { site } from "@/content/site.config";

export default function Marquee() {
  const line = site.marquee.join("   ·   ") + "   ·   ";
  return (
    <div aria-hidden className="overflow-hidden border-y border-line py-6 md:py-10">
      <VelocityRibbon
        text={line}
        pxPerSecond={28}
        copies={4}
        stiffness={300}
        damping={60}
        className="font-display font-normal tracking-[-0.03em] text-[clamp(3rem,8vw,8.5rem)] leading-[1] text-ink/[0.88] pr-[0.3em]"
      />
    </div>
  );
}
