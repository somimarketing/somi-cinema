"use client";
import { useEffect, useState } from "react";
import site from "@/content/site.config";
import { sunTimes, fmtTime } from "@/lib/sun";

/** Amanecer, atardecer y hora local de la ubicación del config. Calculado en el navegador. */
export default function SunWidget() {
  const g = site.geo;
  const s = site.place.sun;
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  const t = now ? sunTimes(now, g.lat, g.lng) : null;
  const rows = [
    { k: s.sunrise, v: t ? fmtTime(t.sunrise, g.timeZone) : "--:--" },
    { k: s.sunset, v: t ? fmtTime(t.sunset, g.timeZone) : "--:--" },
    { k: s.localTime, v: now ? fmtTime(now, g.timeZone) : "--:--" },
  ];
  // Posición del sol en el arco entre amanecer y atardecer (0 a 1). Fuera de ese rango, bajo el horizonte.
  const p = t && now ? (now.getTime() - t.sunrise.getTime()) / (t.sunset.getTime() - t.sunrise.getTime()) : -1;
  const up = p >= 0 && p <= 1;
  const ang = Math.PI * (1 - Math.min(Math.max(p, 0), 1));
  const cx = 60 + Math.cos(ang) * 48;
  const cy = 56 - Math.sin(ang) * 44;
  return (
    <div className="rounded-[2px] border border-ink/12 bg-salt/70 p-5 backdrop-blur-sm md:p-6">
      <div className="flex items-center justify-between gap-6">
        <p className="label text-muted">{s.title}</p>
        <svg viewBox="0 0 120 60" className="h-9 w-[72px]" aria-hidden>
          <path d="M12 56 A48 44 0 0 1 108 56" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="2 4" />
          <line x1="0" y1="56" x2="120" y2="56" stroke="currentColor" strokeOpacity="0.4" />
          {now && <circle cx={up ? cx : 60} cy={up ? cy : 64} r="6" fill="var(--c-sun)" opacity={up ? 1 : 0.35} />}
        </svg>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-4">
        {rows.map((r) => (
          <div key={r.k}>
            <dt className="text-[13px] text-muted">{r.k}</dt>
            <dd className="display tabular mt-1 text-[clamp(1.6rem,2.3vw,2.2rem)] leading-none" suppressHydrationWarning>{r.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
