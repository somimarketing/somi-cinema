// The showcase videos of the templates: plantillas/portadas/<slug>-video.mp4, which the gallery home plays in its hero
// (server/somi-puerta-galeria.ts), and <slug>-video.webp, its first frame at 1600 wide, the poster. Each video is what a
// visitor sees in the site's first 10 seconds on a desktop: the page loads, its opening animation plays for about 3 s,
// then it scrolls slowly down about a screen and a half. 1920x1080 (a 1440x810 page at a device scale of 4/3), 30 fps,
// H.264 High at level 4.0 (what every iPhone since the 4S decodes), yuv420p, BT.709, CRF 20, no audio, faststart, so it
// starts on a phone before it has all come in.
//
//   node tools/plantillas_videos.mjs [base] [slug ...]
//     base   where the previews are served (default http://127.0.0.1:3000): a studio running locally, which answers
//            /plantillas/<slug>/ from plantillas/<slug>/vista/ (server/somi-plantillas.ts)
//     slug   only these templates (default: every slug in the hero list, DESTACADAS in server/somi-puerta-galeria.ts,
//            that has a vista/ folder)
//   CHROME   the Chrome or Chromium binary, when it is not in the usual place
//   FFMPEG   the ffmpeg binary (default: ffmpeg on PATH)
//   CRF      the encoder's quality (default 20). A video that comes out over 5 MB is encoded again a step higher, up
//            to 23, and the line it prints says which CRF it kept.
//   CUADROS  a folder: keep every frame there as <slug>/0000.jpg, to check the take by eye (otherwise they go to a
//            temporary folder and are deleted)
//   SOLO_CODIFICA=1  with CUADROS: record nothing, only encode the MP4 and the poster again from the frames kept there
//            (to try another CRF without a new take)
//
// The take is deterministic, not a screen recording. Headless Chrome drops frames in real time on a heavy WebGL page,
// so the page runs on virtual time instead (Emulation.setVirtualTimePolicy): the clock that drives its timers,
// requestAnimationFrame, CSS animations, GSAP and Lenis only moves 33.3 ms at a time, and a screenshot is taken at each
// step, however long the step takes to draw. While a file is still coming in the clock waits for it, so no frame shows
// a half-loaded page (a request that never ends is given up on after 30 s, and named). A <video> keeps its own clock,
// so each one the page has playing is held still and seeked to the page's time before every frame. A frame the page
// only draws once its clock moves on (a seek, a screenshot or a wheel event waiting on the next animation frame) gets
// the clock in small slices until it comes, and that time is taken off the next steps, so the take stays 10 s of the
// page's time. The scroll is real wheel input (Input.dispatchMouseEvent, mouseWheel), so Lenis and ScrollTrigger react
// as they do to a person; how far it goes is the site's own scroller's say (Lenis may scale the wheel). Each frame's
// scroll step is printed at the end, to check that the motion is even.
//
// Headless Chrome over its DevTools protocol, no npm dependency (Node 22 has fetch and WebSocket built in).

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAIZ = join(REPO, "plantillas");
const [base = "http://127.0.0.1:3000", ...pedidos] = process.argv.slice(2);
const W = 1440, H = 810, ESCALA = 4 / 3;   // 1920x1080 out
const FPS = 30, SEGUNDOS = 10, PASO = 1000 / FPS;
const QUIETO = 3;          // seconds the opening plays before the scroll starts
const BAJA = 1.5 * H;      // how far it scrolls, in CSS pixels
const CRF = Number(process.env.CRF ?? 20), CRF_TOPE = 23, TOPE = 5 * 1048576;
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const CUADROS = process.env.CUADROS;
const SOLO_CODIFICA = process.env.SOLO_CODIFICA === "1";
if (SOLO_CODIFICA && !CUADROS) { console.error("SOLO_CODIFICA needs CUADROS, the folder with the frames."); process.exit(1); }

const chrome = process.env.CHROME ?? [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((p) => existsSync(p));
if (!chrome) { console.error("No Chrome found: set CHROME to its binary."); process.exit(1); }

// the hero list, read from its source so this never drifts from it
const galeria = readFileSync(join(REPO, "server", "somi-puerta-galeria.ts"), "utf-8");
const lista = /const DESTACADAS[^=]*=\s*\[([\s\S]*?)\n\];/.exec(galeria)?.[1] ?? "";
const destacadas = [...lista.matchAll(/slug:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
const slugs = pedidos.length ? pedidos : destacadas.filter((s) => existsSync(join(RAIZ, s, "vista")));
if (!slugs.length) { console.error("No templates to record."); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** How far apart the darkest and the lightest pixel of a PNG are (0 to 255, on luma): 0 is a flat screen. Only what
 *  Chrome's screenshots use: 8 bits a channel, RGB or RGBA, not interlaced. */
function contraste(png) {
  let p = 8, w = 0, h = 0, tipo = 6;
  const datos = [];
  while (p < png.length) {
    const largo = png.readUInt32BE(p), nombre = png.toString("latin1", p + 4, p + 8), d = png.subarray(p + 8, p + 8 + largo);
    if (nombre === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); tipo = d[9]; }
    else if (nombre === "IDAT") datos.push(d);
    p += 12 + largo;
  }
  const bpp = tipo === 2 ? 3 : 4, fila = w * bpp, crudo = inflateSync(Buffer.concat(datos)), px = Buffer.alloc(fila * h);
  for (let y = 0; y < h; y++) {
    const f = crudo[y * (fila + 1)], de = y * (fila + 1) + 1;
    for (let x = 0; x < fila; x++) {
      const a = x >= bpp ? px[y * fila + x - bpp] : 0, b = y ? px[(y - 1) * fila + x] : 0, c = x >= bpp && y ? px[(y - 1) * fila + x - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
      px[y * fila + x] = (crudo[de + x] + pred) & 255;
    }
  }
  let min = 255, max = 0;
  for (let i = 0; i < px.length; i += bpp) {
    const l = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
    if (l < min) min = l;
    if (l > max) max = l;
  }
  return max - min;
}
const port = 9500 + Math.floor(Math.random() * 400);
const perfil = mkdtempSync(join(tmpdir(), "videos-"));
const proc = SOLO_CODIFICA ? null : spawn(chrome, ["--headless=new", "--hide-scrollbars", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--ignore-gpu-blocklist", "--disable-smooth-scrolling", "--autoplay-policy=no-user-gesture-required", "--mute-audio",
  `--window-size=${W},${H}`, `--remote-debugging-port=${port}`, `--user-data-dir=${perfil}`, "about:blank"], { stdio: "ignore" });

let listo = SOLO_CODIFICA;
for (let i = 0; i < 80 && !listo; i++) {
  try { listo = (await fetch(`http://127.0.0.1:${port}/json/version`)).ok; } catch { await sleep(150); }
}
if (!listo) { console.error("Chrome did not start."); proc?.kill(); process.exit(1); }

/** A fresh tab, so no site inherits another's clock, storage or scroll. */
async function pestana() {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });
  let n = 0;
  const pendientes = new Map(), oyentes = new Map(), abiertas = new Map();   // abiertas: requests still coming in
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pendientes.has(d.id)) { pendientes.get(d.id)(d); pendientes.delete(d.id); return; }
    if (d.method === "Network.requestWillBeSent") abiertas.set(d.params.requestId, d.params.request.url);
    else if (d.method === "Network.loadingFinished" || d.method === "Network.loadingFailed") abiertas.delete(d.params.requestId);
    if (d.method && oyentes.has(d.method)) { const f = oyentes.get(d.method); oyentes.delete(d.method); f(d.params); }
  };
  const send = (method, params = {}) => new Promise((r, e) => {
    const i = ++n;
    pendientes.set(i, (d) => (d.error ? e(new Error(`${method}: ${d.error.message}`)) : r(d.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const una = (method) => new Promise((r) => oyentes.set(method, r));
  const ev = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
  const cerrar = async () => { ws.close(); await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}); };
  return { send, una, ev, cerrar, abiertas };
}

// Runs in the page before its own scripts. Every <video> the page starts is held still and remembered (to the page it
// is playing), __mueveVideos(ms) seeks each to where it would be after ms of play, looping as the page asked, and
// __videosListos() says when every one of them has its frame decoded. And a heartbeat: one pixel in the corner, at
// 0.2% opacity so it never shows, changes on every animation frame. On virtual time Chrome draws a page that asks for
// nothing only about once a second, so a still moment (or the first frame) would hold the screenshot for a second of
// the page's time; with the heartbeat there is always a frame to draw.
const EN_PAGINA = `(() => {
  const vivos = new Map();   // video -> { the page's time when it started, where it started }
  let ahora = 0;
  const play = HTMLMediaElement.prototype.play, pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.play = function () {
    if (!(this instanceof HTMLVideoElement)) return play.call(this);
    if (!vivos.has(this)) vivos.set(this, { desde: ahora, base: this.currentTime || 0 });
    if (!this.__quiere) { this.__quiere = true; this.dispatchEvent(new Event("play")); this.dispatchEvent(new Event("playing")); }
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () { this.__quiere = false; vivos.delete(this); return pause.call(this); };
  Object.defineProperty(HTMLMediaElement.prototype, "paused", { get() { return !this.__quiere; }, configurable: true });
  const busca = () => document.querySelectorAll("video[autoplay]").forEach((v) => { if (!vivos.has(v)) { v.removeAttribute("autoplay"); v.play(); } });
  new MutationObserver(busca).observe(document, { childList: true, subtree: true });
  const activos = () => [...vivos.keys()].filter((v) => v.isConnected && v.__quiere);
  window.__mueveVideos = (ms) => {
    ahora = ms; busca();
    for (const v of activos()) {
      const { desde, base } = vivos.get(v);
      if (v.readyState < 1) { if (v.preload === "none") v.preload = "auto"; continue; }
      let t = base + (ms - desde) / 1000;
      const d = v.duration;
      if (isFinite(d) && d > 0) t = v.loop ? t % d : Math.min(t, d - 0.001);
      if (Math.abs(v.currentTime - t) > 0.0005) v.currentTime = t;
    }
    return vivos.size;
  };
  window.__videosListos = () => activos().every((v) => !v.seeking && v.readyState >= 2);
  let punto = null, tono = 0;
  const late = () => {
    if (!punto || !punto.isConnected) {
      punto = document.createElement("div");
      punto.setAttribute("aria-hidden", "true");
      punto.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;pointer-events:none;z-index:2147483647;opacity:.002;background:#000";
      document.documentElement.appendChild(punto);
    }
    punto.style.background = (tono ^= 1) ? "#010101" : "#000";
    requestAnimationFrame(late);
  };
  requestAnimationFrame(late);
})();`;

async function graba(slug) {
  if (SOLO_CODIFICA) return codificaDesde(join(CUADROS, slug), slug, "");
  const url = `${base.replace(/\/$/, "")}/plantillas/${slug}/`;
  const r = await fetch(url).catch(() => null);
  if (!r?.ok) { console.error(`${slug}: ${url} answered ${r?.status ?? "nothing"}, skipped`); return false; }

  const p = await pestana();
  try { return await toma(slug, url, p); } catch (e) { await p.cerrar(); throw e; }
}

/** One take of a site in the tab `p`, then its encoding. */
async function toma(slug, url, p) {
  await p.send("Page.enable");
  await p.send("Runtime.enable");
  await p.send("Network.enable");
  await p.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: ESCALA, mobile: false });
  await p.send("Page.addScriptToEvaluateOnNewDocument", { source: EN_PAGINA });
  // the clock stands still from here; it only moves when we let it, and waits while files come in
  await p.send("Emulation.setVirtualTimePolicy", { policy: "pause" });
  await p.send("Page.navigate", { url });
  // A request that never ends (a stream, a socket, a file the server holds open) would stop the clock for good, so
  // after 30 s of real time a step runs on whatever it has, says which requests it gave up waiting for, and no later
  // step waits for those again. (A slow local server is not that: Ladera's 121 scroll frames take some 10 s to come in
  // while three takes run at once, and the clock rightly waits for them.)
  const colgadas = new Set();
  const avanza = async (ms) => {
    let fin = p.una("Emulation.virtualTimeBudgetExpired");
    const solo = p.abiertas.size > 0 && [...p.abiertas.values()].every((u) => colgadas.has(u));
    await p.send("Emulation.setVirtualTimePolicy", { policy: solo ? "advance" : "pauseIfNetworkFetchesPending", budget: ms, maxVirtualTimeTaskStarvationCount: 5000 });
    if (await Promise.race([fin.then(() => true), sleep(30000).then(() => false)])) return;
    for (const u of p.abiertas.values()) if (!colgadas.has(u)) { colgadas.add(u); console.error(`${slug}: not waiting any longer for ${u}`); }
    fin = p.una("Emulation.virtualTimeBudgetExpired");
    await p.send("Emulation.setVirtualTimePolicy", { policy: "advance", budget: ms, maxVirtualTimeTaskStarvationCount: 5000 });
    await fin;
  };
  // Should a call still wait for a frame the page only draws once its clock moves on (a screenshot, a wheel event the
  // page handles on its next frame), after 20 s the clock is let go a frame (16 ms) at a time until it comes, and that
  // time is taken off the next steps. With the heartbeat (EN_PAGINA) this should not happen, and the wait is long
  // because a busy machine can take seconds to draw a frame in software; the line printed for the site says how much
  // clock it lent when it does. A tab that still does not answer has stopped drawing for good (seen once, on a busy
  // machine): the take is dropped and the site recorded again in a new tab.
  let deuda = 0, prestado = 0;
  const conReloj = async (promesa) => {
    let hecho = false;
    promesa = promesa.finally(() => { hecho = true; });
    await Promise.race([promesa, sleep(20000)]);
    for (let i = 0; !hecho && i < 600; i++) {
      await avanza(16);
      deuda += 16; prestado += 16;
      await Promise.race([promesa, sleep(20)]);
    }
    if (!hecho) throw new Error("the tab stopped drawing");
    return promesa;
  };
  // the document and what it asks for first come in before the first frame (a visitor's blank tab is not the site)
  for (let i = 0; i < 200 && (await p.ev("document.readyState")) !== "complete"; i++) await avanza(1);
  await Promise.race([p.ev("document.fonts ? document.fonts.ready.then(() => 1) : 1"), sleep(10000)]);
  // The take starts once the screen shows something, so it never opens on an empty tab. Not on the page's paint
  // timing: on virtual time Chrome reports first paint seconds after the page is on screen (Orilla's curtain, Grupo
  // Vejar's intro and Ruta Sonora's loader would be half over), so a tiny screenshot is looked at instead, every
  // 16 ms of the page's time, until it is not one flat colour.
  let algo = false;
  for (let i = 0; i < 400; i++) {
    const mini = await conReloj(p.send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: H, scale: 0.1 } }));
    if ((algo = contraste(Buffer.from(mini.data, "base64")) > 8)) break;
    await avanza(16);
  }
  if (!algo) console.error(`${slug}: the screen still showed one flat colour after 6.4 s of the page's time; the take starts anyway`);
  deuda = 0;

  const carpeta = CUADROS ? join(CUADROS, slug) : mkdtempSync(join(tmpdir(), `cuadros-${slug}-`));
  mkdirSync(carpeta, { recursive: true });

  const total = FPS * SEGUNDOS, inicio = QUIETO * FPS;
  // the scroll's speed rises and falls smoothly (a raised cosine), so it starts and stops without a jolt
  const mueve = (k) => (k < inicio ? 0 : 1 - Math.cos(Math.PI * Math.min(1, (k - inicio) / (total - inicio)) * 2) );
  let suma = 0;
  for (let k = 0; k < total; k++) suma += mueve(k);
  const posiciones = [];
  let videos = 0;
  for (let k = 0; k < total; k++) {
    if (k > 0) {
      const d = BAJA * mueve(k) / suma;
      if (d > 0) await conReloj(p.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: W / 2, y: H / 2, deltaX: 0, deltaY: d }));
      // a step never shorter than a millisecond: a long debt is paid back over the next steps
      const paga = Math.min(deuda, PASO - 1);
      deuda -= paga;
      await avanza(PASO - paga);
    }
    // A video decodes its new frame only while the page's clock runs, so the clock is let go a hundredth of a
    // millisecond at a time until every frame is in (some 40 nudges, under half a millisecond), and that time is taken
    // off the next step.
    videos = Math.max(videos, await p.ev(`window.__mueveVideos ? window.__mueveVideos(${k * PASO}) : 0`));
    for (let i = 0; videos && i < 2000 && !(await p.ev("window.__videosListos()")); i++) { await avanza(0.01); deuda += 0.01; }
    const s = await conReloj(p.send("Page.captureScreenshot", { format: "jpeg", quality: 95, captureBeyondViewport: false }));
    writeFileSync(join(carpeta, `${String(k).padStart(4, "0")}.jpg`), Buffer.from(s.data, "base64"));
    posiciones.push(Math.round(await p.ev("scrollY")));
  }
  await p.cerrar();

  const pasos = posiciones.slice(1).map((y, i) => y - posiciones[i]);
  const ok = await codificaDesde(carpeta, slug, `${videos ? `, ${videos} video(s) followed` : ""}${
    prestado ? `, ${Math.round(prestado)} ms of clock lent to stalled frames` : ""}, scrolled ${posiciones.at(-1)} px, steps ${pasos.slice(inicio - 1).join(" ")}`);
  if (!CUADROS) rmSync(carpeta, { recursive: true, force: true });
  return ok;
}

/** The MP4 and its poster from a folder of frames (0000.jpg on). */
async function codificaDesde(carpeta, slug, nota) {
  const salida = join(RAIZ, "portadas", `${slug}-video.mp4`);
  if (!existsSync(join(carpeta, "0000.jpg"))) { console.error(`${slug}: no frames in ${carpeta}`); return false; }
  // H.264 High at level 4.0, yuv420p, faststart, no audio; a step higher on the CRF while it is over 5 MB
  const codifica = (crf) => new Promise((r) => spawn(FFMPEG, ["-y", "-loglevel", "error", "-framerate", String(FPS),
    "-i", join(carpeta, "%04d.jpg"),
    // the screenshots are full-range JPEG; the video is TV range BT.709, as every player expects of HD
    "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,"
      + "setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709",
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.0", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", String(crf),
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
    "-r", String(FPS), "-movflags", "+faststart", "-an", salida], { stdio: "inherit" }).on("close", r));
  let crf = CRF, codigo = await codifica(crf);
  while (codigo === 0 && statSync(salida).size > TOPE && crf < CRF_TOPE) codigo = await codifica(++crf);
  if (codigo !== 0) { console.error(`${slug}: ffmpeg failed (${codigo})`); return false; }

  // the poster: the first frame at 1600 wide
  const poster = await new Promise((r) => spawn(FFMPEG, ["-y", "-loglevel", "error", "-i", join(carpeta, "0000.jpg"),
    "-vf", "scale=1600:-2:flags=lanczos", "-c:v", "libwebp", "-quality", "86", "-frames:v", "1",
    join(RAIZ, "portadas", `${slug}-video.webp`)], { stdio: "inherit" }).on("close", r));
  if (poster !== 0) { console.error(`${slug}: the poster failed (${poster})`); return false; }
  console.log(`${slug}: ${(statSync(salida).size / 1048576).toFixed(2)} MB at CRF ${crf}${nota}`);
  return true;
}

let fallos = 0;
for (const slug of slugs) {
  let hecho = false;
  for (let intento = 1; intento <= 3 && !hecho; intento++) {
    try { hecho = await graba(slug); if (!hecho) break; }
    catch (e) { console.error(`${slug}: ${e.message}${intento < 3 && !SOLO_CODIFICA ? ", recording it again" : ""}`); if (SOLO_CODIFICA) break; }
  }
  if (!hecho) fallos++;
}
proc?.kill();
await sleep(300);
try { rmSync(perfil, { recursive: true, force: true }); } catch { /* Chrome may still hold it */ }
process.exit(fallos ? 1 : 0);
