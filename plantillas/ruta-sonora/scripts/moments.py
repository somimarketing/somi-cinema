"""Capturas de momentos clave: python3 scripts/moments.py [url] [outdir]"""
import sys, time, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3450"
OUT = sys.argv[2] if len(sys.argv) > 2 else "previews/v2"
os.makedirs(OUT, exist_ok=True)
# (nombre, selector de sección, progreso 0..1 dentro de su rango fijado)
def go(pg, y):
    pg.evaluate(f"window.__lenis ? window.__lenis.scrollTo({y}, {{immediate:true, force:true}}) : window.scrollTo(0,{y})")
def shoot_range(pg, name, sel, ps, H, out, idx=0):
    sel = sel.replace("'", '\\"')
    top = pg.evaluate(f"(()=>{{const e=document.querySelectorAll('{sel}')[{idx}]; const r=e.getBoundingClientRect(); return r.top+scrollY}})()")
    h = pg.evaluate(f"document.querySelectorAll('{sel}')[{idx}].offsetHeight")
    pin = pg.evaluate(f"(()=>{{const e=document.querySelectorAll('{sel}')[{idx}]; const s=e.parentElement && e.parentElement.classList.contains('pin-spacer') ? e.parentElement : null; return s ? s.offsetHeight - e.offsetHeight : 0}})()")
    span = (h - H) if pin == 0 else pin
    for p in ps:
        go(pg, top + span * p); time.sleep(1.5)
        pg.screenshot(path=f"{out}/{name}-{int(p*100):03d}.png")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new"])
    for dev, W, H, dpr in [("desktop", 1440, 900, 1), ("mobile", 390, 844, 2)]:
        ctx = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=dpr, has_touch=(dev=="mobile"))
        pg = ctx.new_page(); pg.goto(URL + "/"); pg.wait_for_load_state("networkidle"); time.sleep(4)
        o = f"{OUT}/{dev}-moments"; os.makedirs(o, exist_ok=True)
        shoot_range(pg, "map", "#mapa", [0.05, 0.35, 0.62, 0.97], H, o)
        if dev == "mobile":
            go(pg, pg.evaluate("document.getElementById('mapa').offsetTop") + 0.35 * (pg.evaluate("document.getElementById('mapa').offsetHeight") - H)); time.sleep(1.2)
            pg.click("[aria-label='Detalles del tramo']"); time.sleep(0.9)
            pg.screenshot(path=f"{o}/map-sheet-open.png")
            pg.click("[aria-label='Detalles del tramo']"); time.sleep(0.5)
        for i in range(5):
            shoot_range(pg, f"hop{i}", "section[aria-label^='Tramo'], section[aria-label^='Llegada']", [0.15, 0.45, 0.82, 1.0], H, o, i)
        shoot_range(pg, "kino-horizontal", "section[aria-label='Frente a la playa']", [0.1, 0.5, 0.95], H, o)
        shoot_range(pg, "sancarlos-sunset", "section[aria-label^='Playa Los Algodones']", [0.0, 0.5, 1.0], H, o)
        shoot_range(pg, "guaymas-clock", "section[aria-label='Una mañana en el puerto']", [0.0, 0.5, 1.0], H, o)
        shoot_range(pg, "alamos-arcade", "section[aria-label='La ciudad de los portales']", [0.0, 0.45, 1.0], H, o)
        shoot_range(pg, "ventana", "section[aria-label='Entre parada y parada']", [0.1, 0.6], H, o)
        ctx.close()
    b.close()
print("ok")
