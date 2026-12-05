/**
 * Amanecer y atardecer con la ecuación solar de la NOAA (precisión de un par de minutos).
 * Devuelve fechas UTC; se muestran con la zona horaria del config.
 */
const rad = Math.PI / 180;

export function sunTimes(date: Date, lat: number, lng: number) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86400000);
  const g = ((2 * Math.PI) / 365) * (day - 1);
  const eqTime =
    229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
  const base = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const sunrise = new Date(base + (720 - 4 * (lng + ha) - eqTime) * 60000);
  const sunset = new Date(base + (720 - 4 * (lng - ha) - eqTime) * 60000);
  return { sunrise, sunset };
}

export const fmtTime = (d: Date, timeZone: string) =>
  new Intl.DateTimeFormat("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(d);
