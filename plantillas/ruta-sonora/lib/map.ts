import map from "@/content/sonora-map.json";
import { site } from "@/content/site.config";

export type Box = [number, number, number, number];
export { map };
export const VB = map.viewBox.split(" ").map(Number) as Box;
export const stopPts = site.stops.map((s) => (map.points as Record<string, number[]>)[s.mapPoint]);

// Misma proyección que content/sonora-map.json
const [bx0, , , by1] = map.bbox;
const kx = Math.cos((map.lat0 * Math.PI) / 180) * map.scale;
export const project = (lat: number, lon: number) => [(lon - bx0) * kx, (by1 - lat) * map.scale];

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpBox = (a: Box, b: Box, t: number): Box => a.map((v, i) => v + (b[i] - v) * t) as Box;

/** cubic-bezier(x1, y1, x2, y2) como función de easing. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5 || d === 0) break;
      t -= e / d;
    }
    return sy(clamp01(t));
  };
}
/** La curva de transición pedida: cubic-bezier(0.65, 0, 0.35, 1) */
export const hopEase = bezier(0.65, 0, 0.35, 1);

/** Caja centrada en un punto con un tamaño mínimo. */
export const boxAround = (x: number, y: number, size: number): Box => [x - size / 2, y - size / 2, size, size];

/** Corrimiento al este (px) de la cámara en pantallas angostas. */
export const MOBILE_PAN_E = 40;

/** Ajusta una caja al aspecto del viewport (meet). */
export function fitBox(b: Box, W: number, H: number, freeW = W, freeH = H, offsetY = 0): Box {
  const scale = Math.max(b[2] / freeW, b[3] / freeH);
  const w = W * scale, h = H * scale;
  const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
  const panE = W < 600 ? MOBILE_PAN_E : 0; // en móvil se corre al este para que no se corten las etiquetas
  return [cx - (freeW / 2 + panE) * scale, cy - (freeH / 2 + offsetY) * scale, w, h];
}

/** Coordenadas de pantalla de un punto del mapa con una cámara dada (preserveAspectRatio meet). */
export function toScreen(cam: Box, W: number, H: number, x: number, y: number) {
  const sc = Math.min(W / cam[2], H / cam[3]);
  const ox = (W - cam[2] * sc) / 2, oy = (H - cam[3] * sc) / 2;
  return [ox + (x - cam[0]) * sc, oy + (y - cam[1]) * sc, sc] as const;
}

export const routeBoxFromPaths = (paths: SVGPathElement[], pad = 110): Box => {
  const bs = paths.map((p) => p.getBBox());
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  const X = Math.max(...bs.map((b) => b.x + b.width)), Y = Math.max(...bs.map((b) => b.y + b.height));
  return [x - pad, y - pad, X - x + pad * 2, Y - y + pad * 2];
};
