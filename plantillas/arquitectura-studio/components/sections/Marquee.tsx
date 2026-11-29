"use client";

import ScrollVelocity from "@/components/motion/ScrollVelocity";
import { site } from "@/content/site.config";

export default function Marquee() {
  const line = site.marquee.join("   ·   ") + "   ·   ";
  return (
    <div aria-hidden className="overflow-hidden border-y border-line py-6 md:py-10">
      <ScrollVelocity
        texts={[line]}
        velocity={28}
        numCopies={4}
        damping={60}
        stiffness={300}
        className="font-display font-normal tracking-[-0.03em] text-[clamp(3rem,8vw,8.5rem)] leading-[1] text-ink/[0.88] pr-[0.3em]"
        scrollerClassName="scroller"
      />
    </div>
  );
}
