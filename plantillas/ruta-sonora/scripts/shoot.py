"""Capturas de QA: python3 scripts/shoot.py [url] [outdir] [desktop|mobile|all]"""
import sys, time, os
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3450"
OUT = sys.argv[2] if len(sys.argv) > 2 else "previews/final"
WHICH = sys.argv[3] if len(sys.argv) > 3 else "all"
os.makedirs(OUT, exist_ok=True)
SIZES = [("desktop", 1440, 900), ("mobile", 390, 844)]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--headless=new"])
    for name, w, h in SIZES:
        if WHICH != "all" and WHICH != name: continue
        ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if name == "mobile" else 1, has_touch=(name=="mobile"))
        page = ctx.new_page()
        errs = []
        page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(URL + "/")
        page.wait_for_load_state("networkidle")
        page.evaluate("document.fonts.ready")
        time.sleep(1.1)
        page.screenshot(path=f"{OUT}/{name}-00-intro.png")
        time.sleep(2.6)
        page.screenshot(path=f"{OUT}/{name}-01-hero.png")
        i = 2
        y = 0
        while True:
            total = page.evaluate("document.documentElement.scrollHeight")
            if y >= total - h: break
            target = min(y + h * 0.85, total - h)
            steps = 10
            for s in range(1, steps + 1):
                yy = y + (target - y) * s / steps
                page.evaluate(f"window.__lenis ? window.__lenis.scrollTo({yy}, {{immediate: true, force: true}}) : window.scrollTo(0, {yy})")
                time.sleep(0.06)
            y = target
            time.sleep(1.6)
            page.screenshot(path=f"{OUT}/{name}-{i:02d}.png")
            i += 1
        print(name, "shots", i, "scrollY", page.evaluate("scrollY"), "height", total, "errors", errs[:5])
        ctx.close()
    b.close()
