// The scroll strips of the templates: plantillas/portadas/<slug>-recorrido.webp, which the gallery home plays in its
// hero and on a cover under the pointer (server/somi-puerta-galeria.ts). Each is six desktop screens of the template's
// static preview, taken one under the other at 1440x900 and stitched at half size into one tall WebP (720x2700).
// Fixed bars are hidden after the first screen, so the header shows once.
//
//   node tools/plantillas_recorridos.mjs [base] [slug ...]
//     base   where the previews are served (default http://127.0.0.1:3000): a studio running locally, which answers
//            /plantillas/<slug>/ from plantillas/<slug>/vista/ (server/somi-plantillas.ts)
//     slug   only these templates (default: every catalogue entry with a vista/ folder)
//   CHROME   the Chrome or Chromium binary, when it is not in the usual place
//
// Headless Chrome over its DevTools protocol, no npm dependency (Node 22 has fetch and WebSocket built in).

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "plantillas");
const [base = "http://127.0.0.1:3000", ...pedidos] = process.argv.slice(2);
const W = 1440, H = 900, PANTALLAS = 6;

const chrome = process.env.CHROME ?? [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((p) => existsSync(p));
if (!chrome) { console.error("No Chrome found: set CHROME to its binary."); process.exit(1); }

const catalogo = JSON.parse(readFileSync(join(RAIZ, "catalogo.json"), "utf-8").replace(/^\uFEFF/, ""));
const slugs = pedidos.length ? pedidos
  : catalogo.map((e) => e.slug).filter((s) => existsSync(join(RAIZ, s, "vista")));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9500 + Math.floor(Math.random() * 400);
const perfil = mkdtempSync(join(tmpdir(), "recorridos-"));
const proc = spawn(chrome, ["--headless=new", "--hide-scrollbars", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist", `--remote-debugging-port=${port}`, `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore" });

let lista;
for (let i = 0; i < 80 && !lista; i++) {
  try { lista = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch { await sleep(150); }
}
const ws = new WebSocket(lista.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const pendientes = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pendientes.has(d.id)) { pendientes.get(d.id)(d); pendientes.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++n; pendientes.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.result?.value;

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
let fallos = 0;
for (const slug of slugs) {
  const url = `${base.replace(/\/$/, "")}/plantillas/${slug}/`;
  const r = await fetch(url).catch(() => null);
  if (!r?.ok) { console.error(`${slug}: ${url} answered ${r?.status ?? "nothing"}, skipped`); fallos++; continue; }
  await send("Page.navigate", { url });
  await sleep(4500);   // fonts, images and the first entrance animations
  const cuadros = [];
  for (let k = 0; k < PANTALLAS; k++) {
    if (k === 1) await ev(`document.querySelectorAll("body *").forEach(e=>{if(getComputedStyle(e).position==="fixed")e.style.visibility="hidden"});1`);
    await ev(`scrollTo({top:${k * H},behavior:"instant"});1`);
    await sleep(1100);   // what reveals on scroll has time to come in
    const y = await ev("scrollY");
    const s = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y, width: W, height: H, scale: 0.5 } });
    cuadros.push(s.result.data);
  }
  const webp = await ev(`(async()=>{const fr=${JSON.stringify(cuadros)};
const ims=await Promise.all(fr.map(b=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src="data:image/png;base64,"+b})));
const c=document.createElement("canvas");c.width=${W / 2};c.height=${H / 2}*ims.length;const g=c.getContext("2d");
ims.forEach((im,k)=>g.drawImage(im,0,k*${H / 2}));return c.toDataURL("image/webp",.8).split(",")[1]})()`);
  const salida = join(RAIZ, "portadas", `${slug}-recorrido.webp`);
  writeFileSync(salida, Buffer.from(webp, "base64"));
  console.log(`${slug}: ${Math.round(statSync(salida).size / 1024)} KB`);
}
ws.close();
proc.kill();
await sleep(300);
try { rmSync(perfil, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
process.exit(fallos ? 1 : 0);
