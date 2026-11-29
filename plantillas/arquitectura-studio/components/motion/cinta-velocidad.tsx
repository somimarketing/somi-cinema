// Somi XL motion. Written from scratch for Somi; not derived from any third-party component source.
"use client";

import { useEffect, useRef } from "react";

type VelocityRibbonProps = {
  text: string;
  /** Classes for each copy of the text (type, size, colour, spacing). Each copy ends in a hard space. */
  className?: string;
  /** Drift speed at rest, in pixels per second. Positive drifts to the right. */
  pxPerSecond?: number;
  /** How many copies sit side by side; enough to cover the widest screen. */
  copies?: number;
  /** Spring that smooths the page's scroll speed before it boosts the drift. */
  stiffness?: number;
  damping?: number;
  /** Scroll speed (px/s) that adds one extra multiple of the resting speed. */
  boostPer?: number;
  /** Largest extra multiple the scroll can add. */
  maxBoost?: number;
};

/**
 * One line of large type that drifts sideways without end. Scrolling the page
 * speeds it up, and the direction follows the last scroll direction.
 */
export default function VelocityRibbon({
  text,
  className = "",
  pxPerSecond = 28,
  copies = 4,
  stiffness = 300,
  damping = 60,
  boostPer = 190,
  maxBoost = 5,
}: VelocityRibbonProps) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    if (!first) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let period = first.offsetWidth;
    let offset = -0.25 * period;
    let heading = 1;
    // spring state: smoothed scroll speed and its rate of change
    let speed = 0;
    let accel = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let frame = 0;

    const place = () => {
      el.style.transform = `translate3d(${offset.toFixed(2)}px,0,0)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      if (dt > 0) {
        const y = window.scrollY;
        const raw = (y - lastY) / dt;
        lastY = y;
        // integrate the spring in small slices so large frames stay stable
        const slices = Math.ceil(dt / 0.004);
        const h = dt / slices;
        for (let i = 0; i < slices; i++) {
          accel += (stiffness * (raw - speed) - damping * accel) * h;
          speed += accel * h;
        }
        const boost = Math.max(-maxBoost, Math.min(maxBoost, speed / boostPer));
        if (boost > 0.0001) heading = 1;
        else if (boost < -0.0001) heading = -1;
        offset += heading * pxPerSecond * (1 + Math.abs(boost)) * dt;
        if (period > 0) {
          offset = ((offset % period) + period) % period;
          if (offset > 0) offset -= period;
        }
        place();
      }
      frame = requestAnimationFrame(tick);
    };

    const measure = () => {
      period = first.offsetWidth;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(first);

    place();
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [pxPerSecond, stiffness, damping, boostPer, maxBoost]);

  return (
    <div className="relative overflow-hidden">
      <div ref={track} className="flex whitespace-nowrap will-change-transform">
        {Array.from({ length: copies }, (_, i) => (
          <span key={i} className={`shrink-0 ${className}`} aria-hidden={i > 0 || undefined}>
            {text}&nbsp;
          </span>
        ))}
      </div>
    </div>
  );
}
