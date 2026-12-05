// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ScrollWipeProps = {
  src: string;
  alt?: string;
  /** Extra scroll, in screen heights, while the stage stays pinned. */
  runway?: number;
  /** Share of the whole path (entering the screen to leaving the pin) at which the image is fully shown. */
  settleAt?: number;
  /** Height of the soft lower edge of the reveal, in % of the stage. */
  feather?: number;
  /** Image scale before the reveal; it eases back to 1. */
  zoom?: number;
  /** Colour behind the image while it is hidden. */
  background?: string;
  /** Content laid over the image; it fades up near the end of the reveal. */
  children?: ReactNode;
  className?: string;
};

const HIDDEN = "linear-gradient(transparent, transparent)";
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Cubic-bezier easing (x1, y1, x2, 1) solved by bisection. */
function bezier(x1: number, y1: number, x2: number, x: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 22; i++) {
    const t = (lo + hi) / 2;
    const bx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    if (bx < x) lo = t;
    else hi = t;
  }
  const t = (lo + hi) / 2;
  return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t + t * t * t;
}

/** Vertical mask: solid above `edge`%, fading out over `feather`% below it. */
function curtain(edge: number, feather: number) {
  const steps = 14;
  const stops: string[] = [];
  for (let k = 0; k <= steps; k++) {
    const a = 1 - smoother(k / steps);
    stops.push(`rgba(0,0,0,${a.toFixed(3)}) ${(edge + (feather * k) / steps).toFixed(2)}%`);
  }
  return `linear-gradient(180deg, ${stops.join(", ")})`;
}

/**
 * A full-screen image that is uncovered from top to bottom as the page scrolls.
 * The stage pins for `runway` screens while the reveal finishes, the image
 * settles from a slight zoom, and the content fades up at the end.
 */
export default function ScrollWipe({
  src,
  alt = "",
  runway = 0.8,
  settleAt = 0.72,
  feather = 18,
  zoom = 1.12,
  background = "transparent",
  children,
  className = "",
}: ScrollWipeProps) {
  const outer = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const over = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = outer.current;
    const m = layer.current;
    const img = photo.current;
    const top = over.current;
    if (!box || !m || !img || !top) return;

    const paint = (p: number) => {
      const edge = -feather + (100 + feather) * bezier(0.2, 0.1, 0.65, clamp01((p - 0.22) / 0.78));
      const mask = curtain(edge, feather);
      m.style.maskImage = mask;
      m.style.webkitMaskImage = mask;
      img.style.transform = `scale(${(zoom - (zoom - 1) * smooth(p)).toFixed(4)})`;
      const c = smooth(clamp01((p - 0.48) / 0.35));
      top.style.opacity = c.toFixed(3);
      top.style.transform = `translate3d(0, ${(20 * (1 - c)).toFixed(2)}px, 0)`;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(1);
      return;
    }

    // progress from the moment the stage enters the screen to `settleAt` of its whole path
    const target = () => {
      const vh = window.innerHeight;
      const r = box.getBoundingClientRect();
      return clamp01((vh - r.top) / ((1 + runway) * vh * settleAt));
    };

    let shown = target();
    let last = performance.now();
    let frame = 0;
    paint(shown);
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const goal = target();
      // close about a third of the gap every 60th of a second, so fast flicks still read as a sweep
      shown += (goal - shown) * (1 - Math.pow(0.63, dt * 60));
      if (Math.abs(goal - shown) < 0.0005) shown = goal;
      paint(shown);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runway, settleAt, feather, zoom]);

  return (
    <section ref={outer} className={`relative w-full ${className}`} style={{ height: `${(1 + runway) * 100}vh`, background }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div ref={layer} className="absolute inset-0" style={{ maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskImage: HIDDEN, WebkitMaskImage: HIDDEN }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={photo} src={src} alt={alt} className="absolute inset-0 h-full w-full select-none object-cover will-change-transform" />
        </div>
        <div ref={over} className="absolute inset-0 will-change-transform" style={{ opacity: 0 }}>
          {children}
        </div>
      </div>
    </section>
  );
}
