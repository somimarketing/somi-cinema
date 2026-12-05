"""Auditoría de contraste por píxeles (texto chico < 24px, o < 18.66px si no es negrita).
Recorre la página, fotografía el fondo con el texto oculto y compara cada elemento con
su fondo real (fotos, degradados y mapas incluidos). Métrica: percentil 10 del contraste
entre el color del texto (con su opacidad compuesta) y los píxeles de fondo bajo su caja.
Uso: python3 scripts/contrast.py [url] [out.json]"""
import sys, json, io, time
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3450"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/contrast.json"
COLLECT = r"""() => {
  const out = []; const H = innerHeight, W = innerWidth;
  // Los colores pueden venir en oklab/color-mix: se convierten a sRGB pintándolos en un canvas
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx2 = cv.getContext('2d', { willReadFrequently: true });
  const toRGBA = (c) => { cx2.clearRect(0, 0, 1, 1); cx2.fillStyle = '#000'; cx2.fillStyle = c; cx2.fillRect(0, 0, 1, 1); const d = cx2.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (!el || seen.has(el) || el.closest('svg')) continue; seen.add(el);
    const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize); const fw = parseInt(cs.fontWeight);
    if (fs >= 24 || (fs >= 18.66 && fw >= 700)) continue;
    const range = document.createRange(); range.selectNodeContents(t); const r = range.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
    if (r.top < 0 || r.bottom > H || r.left < 0 || r.right > W) continue;
    let op = 1, e = el, vis = true, blend = null;
    while (e && e !== document.documentElement) { const c = getComputedStyle(e); op *= parseFloat(c.opacity); if (c.visibility === 'hidden' || c.display === 'none') vis = false; if (c.mixBlendMode !== 'normal' && !blend) blend = c.mixBlendMode;
      const cp = c.clipPath; if (cp && cp !== 'none' && cp.startsWith('circle(0')) vis = false; e = e.parentElement; }
    if (!vis || op < 0.6) continue;
    // ¿está tapado por otra capa?
    const cx = Math.min(W-1, Math.max(0, r.left + r.width/2)), cy = Math.min(H-1, Math.max(0, r.top + r.height/2));
    const top = document.elementFromPoint(cx, cy); if (top && top !== el && !el.contains(top) && !top.contains(el)) continue;
    const m = toRGBA(cs.color);
    out.push({ text: t.textContent.trim().slice(0, 60), cls: (el.className && el.className.baseVal === undefined ? el.className : '').slice(0, 90),
      fs, fw, color: m.slice(0,3), a: (m[3] ?? 1) * op, blend, box: [r.left, r.top, r.width, r.height] });
  }
  return out;
}"""
def lum(c):
    c = c / 255.0; c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
def go(pg, y): pg.evaluate(f"window.__lenis ? window.__lenis.scrollTo({y}, {{immediate:true, force:true}}) : window.scrollTo(0,{y})")
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new"])
    for dev, W, H in [("1440", 1440, 900), ("390", 390, 844)]:
        ctx = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=(W < 600))
        pg = ctx.new_page(); pg.goto(URL); pg.wait_for_load_state("networkidle"); time.sleep(4)
        pg.add_style_tag(content=".__hidetext *:not(svg):not(svg *){color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important;transition:none!important}")
        total = pg.evaluate("document.documentElement.scrollHeight")
        worst = {}
        y = 0
        while y < total:
            go(pg, y); time.sleep(1.1)
            items = pg.evaluate(COLLECT)
            pg.evaluate("document.documentElement.classList.add('__hidetext')"); time.sleep(0.15)
            bg = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert("RGB"), dtype=np.float64)
            pg.evaluate("document.documentElement.classList.remove('__hidetext')")
            for it in items:
                x, yy, w, h = [int(round(v)) for v in it["box"]]
                patch = bg[max(0, yy):yy + h, max(0, x):x + w].reshape(-1, 3)
                if patch.size == 0: continue
                fg = np.array(it["color"], dtype=np.float64)
                if it["blend"] == "difference": col = np.abs(patch - fg)
                else: col = fg * it["a"] + patch * (1 - it["a"])
                L1, L2 = lum(col), lum(patch)
                cr = (np.maximum(L1, L2) + 0.05) / (np.minimum(L1, L2) + 0.05)
                v = float(np.percentile(cr, 10))
                key = it["text"] + "|" + it["cls"]
                if key not in worst or v < worst[key]["ratio"]:
                    worst[key] = {"text": it["text"], "cls": it["cls"], "fs": it["fs"], "ratio": round(v, 2), "y": y}
            y += int(H * 0.45)
        res[dev] = sorted(worst.values(), key=lambda r: r["ratio"])
        ctx.close()
    b.close()
json.dump(res, open(OUT, "w"), ensure_ascii=False, indent=1)
for dev, rows in res.items():
    fails = [r for r in rows if r["ratio"] < 4.5]
    print(f"{dev}px: {len(rows)} textos chicos medidos, {len(fails)} por debajo de 4.5:1, mínimo {rows[0]['ratio'] if rows else '-'}")
    for r in fails[:60]: print(f"  {r['ratio']:5.2f}  {r['fs']:.0f}px  {r['text'][:40]!r}  [{r['cls'][:60]}]")
