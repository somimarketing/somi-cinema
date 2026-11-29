import time
from playwright.sync_api import sync_playwright
U="http://localhost:3410"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--headless=new"])
    pg=b.new_page(viewport={"width":1440,"height":900})
    pg.goto(U);pg.wait_for_load_state("networkidle");time.sleep(3.5)
    def go(sel,off=0):
        y=pg.evaluate(f"document.querySelector('{sel}').getBoundingClientRect().top+scrollY+{off}")
        cur=pg.evaluate("scrollY")
        for s in range(1,16):
            pg.evaluate(f"window.__lenis.scrollTo({cur+(y-cur)*s/15},{{immediate:true,force:true}})");time.sleep(0.05)
        time.sleep(1.8)
    go('#carta',200)
    pg.mouse.move(1000,500);time.sleep(0.2)
    row=pg.query_selector_all('.dish-row')[1].bounding_box()
    pg.mouse.move(row['x']+200,row['y']+40,steps=8);time.sleep(1.2)
    pg.screenshot(path="previews/final/desktop-carta-hover.png")
    pg.click('#tab-brasas');time.sleep(0.4)
    row=pg.query_selector_all('.dish-row')[0].bounding_box()
    pg.mouse.move(row['x']+320,row['y']+40,steps=8);time.sleep(1.3)
    pg.screenshot(path="previews/final/desktop-carta-brasas.png")
    go('#cocina',0)
    pg.screenshot(path="previews/final/desktop-cocina.png")
    go('#reservar',0)
    pg.select_option('#r-date',index=3);pg.fill('#r-name','Ana');time.sleep(0.4)
    pg.screenshot(path="previews/final/desktop-reservar.png")
    b.close()
