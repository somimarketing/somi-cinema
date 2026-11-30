"""Captura la apertura de una parada y su unión con la sección siguiente.
Uso: python3 scripts/stop_hero.py url outdir [indice_tramo=2]"""
import sys, time, os
from playwright.sync_api import sync_playwright
URL, OUT = sys.argv[1], sys.argv[2]; IDX = int(sys.argv[3]) if len(sys.argv) > 3 else 2
os.makedirs(OUT, exist_ok=True)
SEL = "section[aria-label^=\"Tramo\"], section[aria-label^=\"Llegada\"]"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new"])
    for dev, W, H, dpr in [("desktop", 1440, 900, 1), ("mobile", 390, 844, 2)]:
        pg = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=dpr, has_touch=dev == "mobile").new_page()
        pg.goto(URL); pg.wait_for_load_state("networkidle"); time.sleep(4)
        end = pg.evaluate(f"(()=>{{const e=document.querySelectorAll('{SEL}')[{IDX}];return e.getBoundingClientRect().top+scrollY+e.offsetHeight-innerHeight}})()")
        for name, dy in [("hero", 0), ("union", int(H * 0.55))]:
            # se acerca en pasos para que el scrub llegue al final
            for k in range(6, -1, -1):
                pg.evaluate(f"window.__lenis.scrollTo({end + dy - k * 120}, {{immediate:true, force:true}})"); time.sleep(0.25)
            time.sleep(1.6)
            pg.screenshot(path=f"{OUT}/{dev}-{name}.png")
    b.close()
print("ok")
