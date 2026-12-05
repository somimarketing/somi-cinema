"use client";

import { useEffect, useRef, useState } from "react";
import type { Data } from "@puckeditor/core";
import { SiteRenderer } from "./site-renderer";

const PAGE_WIDTH = 1360;

/** Live, scaled-down render of a template. Same blocks, no screenshots to maintain. */
export function Thumbnail({ data }: { data: Data }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / PAGE_WIDTH);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative aspect-[4/3] w-full overflow-hidden" aria-hidden>
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
        style={{ width: PAGE_WIDTH, transform: `scale(${scale})` }}
        inert
      >
        <SiteRenderer data={data} />
      </div>
    </div>
  );
}
