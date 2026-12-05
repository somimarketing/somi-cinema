"""Capturas de QA: python3 scripts/shoot.py [url] [outdir]"""
import sys, time
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3110"
OUT = sys.argv[2] if len(sys.argv) > 2 else "previews"
PATHS = [("home", "/"), ("proyecto", "/proyectos/casa-mirador")]
SIZES = [("desktop", 1440, 900, 1), ("mobile", 390, 844, 3)]

def settle(page):
    page.wait_for_load_state("networkidle")
    page.evaluate("document.fonts.ready")
    time.sleep(0.5)

def scroll_through(page):
    h = page.evaluate("document.documentElement.scrollHeight")
    vh = page.evaluate("innerHeight")
    y = 0
    while y < h:
        page.mouse.wheel(0, vh * 0.6)
        time.sleep(0.25)
        y += vh * 0.6
        h = page.evaluate("document.documentElement.scrollHeight")
    time.sleep(1.2)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new"])
    for name, w, h, dpr in SIZES:
        # 1) Hero con movimiento real
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr if dpr < 3 else 2)
        page = ctx.new_page()
        for pname, path in PATHS:
            page.goto(URL + path)
            settle(page)
            time.sleep(3.2)
            page.screenshot(path=f"{OUT}/{name}-{pname}-hero.png")
        # Secciones con movimiento real: obra, franja fijada y contacto
        page.goto(URL + "/")
        settle(page)
        for label, sel, extra in [("obra", "#obra", 0.0), ("caso", "#caso", 0.55), ("contacto", "#contacto", 0.0)]:
            y = page.evaluate(f"document.querySelector('{sel}').getBoundingClientRect().top + scrollY")
            dist = page.evaluate("document.documentElement.scrollWidth") if False else 0
            target = y + extra * (h * 3)
            steps = 12
            cur = page.evaluate("scrollY")
            for i in range(1, steps + 1):
                page.evaluate(f"window.scrollTo(0, {cur + (target - cur) * i / steps})")
                time.sleep(0.12)
            time.sleep(2.0)
            page.screenshot(path=f"{OUT}/{name}-home-{label}.png")
        ctx.close()
        # 2) Página completa en estado final (reduced motion = estados finales de cada animación)
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="reduce")
        page = ctx.new_page()
        for pname, path in PATHS:
            page.goto(URL + path)
            settle(page)
            scroll_through(page)
            page.evaluate("window.scrollTo(0,0)")
            time.sleep(1.0)
            page.screenshot(path=f"{OUT}/{name}-{pname}-full.png", full_page=True)
        ctx.close()
    b.close()
print("ok")
