"use client";
import { useEffect, useState } from "react";

/** Reloj en la zona horaria del restaurante. Vacío hasta montar para evitar desajustes de hidratación. */
export default function LocalClock({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return <span className="tabular-nums">{now || "--:--"}</span>;
}
