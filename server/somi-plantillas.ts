// SOMI XL: /plantillas, the public showcase of Somi's web templates. Nobody signs in to see it.
//
//   GET /plantillas                    the showcase page, built here from plantillas/catalogo.json
//   GET /plantillas/<slug>/...         the template's static preview, from plantillas/<slug>/vista/ and nowhere else.
//                                      Every answer under it says X-Robots-Tag: noindex: the previews show fictional
//                                      businesses, so search engines may crawl them (robots.txt) but never list them
//   GET /plantillas/portadas/<f>.webp  the covers, and the home's showcase videos (<f>.mp4, in byte ranges for Safari):
//                                      <slug>-escritorio|telefono|recorrido|video, and only for a slug in catalogo.json
//
// server.ts asks this module first, right after the foreign() check and before accounts and the passcode, the same
// way PR #4 hooks /herramientas: `if (await plantillas(req, res, parts, url)) return;`. Anything that is not under
// /plantillas is left to the studio (false).
//
// What is public is exactly three things: the page, each listed template's vista/ folder, and the listed templates'
// covers. A template's source (plantillas/<slug>/ outside vista/, its README, its package.json) is never served, a slug
// that is not in catalogo.json is a 404 even when its folder or its covers exist (a site taken off the catalogue takes
// its covers and its video with it, as Despacho legal did), and a path that tries to leave vista/ (dot segments, encoded or
// not, encoded slashes, backslashes, hidden files, a symlink pointing out) is a 404. The checks work on the raw request
// path, because Node's URL parser resolves ".." and "%2e%2e" before anyone sees them.
//
// FREEFIELD_PLANTILLAS moves the root (tests point it at test/fixtures/plantillas); the default is <repo>/plantillas.
// With no catalogo.json the page still renders, with an honest "Pronto", and every other route is a 404.
//
// The page is one string: inline CSS and JS, no framework, no build step, like server/somi-door.ts. Its wheel is our
// own plain JS rebuild of the "Works Wheel" from CrafterUI: a ring of cards around the title that opens, on the first
// notch of scroll or the "Ver plantillas" button, into a vertical 3D drum with an index of names beside it. The ring
// and drum geometry (the constants and place() below) is ported from CrafterUI's works-wheel.tsx, under its licence:
//
//   MIT License
//   Copyright (c) 2026 CrafterUI
//   Copyright (c) 2026 Moumen Soliman (site scaffold, from github.com/moumen-soliman/lab)
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
//   documentation files (the "Software"), to deal in the Software without restriction, including without limitation
//   the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
//   to permit persons to whom the Software is furnished to do so, subject to the following conditions:
//   The above copyright notice and this permission notice shall be included in all copies or substantial portions of
//   the Software.
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
//   THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
//   TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//   SOFTWARE.
//
// Everything else on the page (the markup, the list, the keyboard, the themes, reduced motion, phones) is ours.
// Under reduced motion, on touch screens and below 1024px there is no wheel at all: the same real list, as a grid.

import { createReadStream, readFileSync, realpathSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { FAVICON_LINK, shareImageTags } from "./somi-marca.ts";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BRAND = join(REPO, "web", "brand");
/** The public address, for og:url (the same setting and default as server/somi-tools.ts). */
const SITE = (process.env.FREEFIELD_PUBLIC_URL || "https://xl.somi.city").replace(/\/$/, "");

/** `grupo: "medida"` is a made-to-order example, not a template for sale; `etiqueta` is a short label on its card. */
export type Plantilla = { slug: string; nombre: string; linea: string; tipo?: string; grupo?: "medida"; etiqueta?: string };

const ETIQUETA_MAX = 40;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** A cover's file name: the slug it belongs to, then what it is (tools/plantillas_recorridos.mjs, plantillas_videos.mjs). */
const COVER = /^([a-z0-9]+(?:-[a-z0-9]+)*)-(?:escritorio|telefono|recorrido|video)\.(?:webp|mp4)$/;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json",
  ".map": "application/json", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf", ".mp4": "video/mp4",
  ".webm": "video/webm", ".mp3": "audio/mpeg", ".pdf": "application/pdf",
};

const PAGE_CACHE = "public, max-age=300";
/** On everything a preview serves, its redirects included: a fictional business must never turn up in a search. */
const NOINDEX = { "x-robots-tag": "noindex" } as const;
const ASSET_CACHE = "public, max-age=3600";
const HASHED_CACHE = "public, max-age=31536000, immutable";

/** catalogo.json, or [] when it is missing or unreadable. Entries without a valid slug, name and line are left out.
 *  `grupo` is kept only when it is "medida" (anything else is a template); `etiqueta` only when it is a short string. */
export function readCatalog(root: string): Plantilla[] {
  let raw: unknown;
  try { raw = JSON.parse(readFileSync(join(root, "catalogo.json"), "utf-8")); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Plantilla[] = [];
  for (const e of raw as Record<string, unknown>[]) {
    if (!e || typeof e !== "object") continue;
    const { slug, nombre, linea, tipo, grupo, etiqueta } = e;
    if (typeof slug !== "string" || !SLUG.test(slug) || slug === "portadas" || seen.has(slug)) continue;
    if (typeof nombre !== "string" || !nombre.trim() || typeof linea !== "string") continue;
    seen.add(slug);
    const label = typeof etiqueta === "string" ? etiqueta.trim() : "";
    out.push({ slug, nombre: nombre.trim(), linea: linea.trim(), ...(typeof tipo === "string" ? { tipo } : {}),
      ...(grupo === "medida" ? { grupo: "medida" as const } : {}),
      ...(label && label.length <= ETIQUETA_MAX ? { etiqueta: label } : {}) });
  }
  return out;
}

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function brand(name: string): string {
  try { return readFileSync(join(BRAND, name), "utf-8"); } catch { return ""; }
}

/** Is `file` (after symlinks) inside `dir`? Both must exist. */
function inside(dir: string, file: string): boolean {
  try {
    const d = realpathSync(dir), f = realpathSync(file);
    return f === d || f.startsWith(d + sep);
  } catch {
    return false;
  }
}

function isFile(p: string): boolean {
  try { return statSync(p).isFile(); } catch { return false; }
}
function isDir(p: string): boolean {
  try { return statSync(p).isDirectory(); } catch { return false; }
}

/** The raw path's segments after /plantillas, decoded one by one, or null when one of them is not safe to use. */
function segments(raw: string): { segs: string[]; slash: boolean } | null {
  const rest = raw.slice("/plantillas".length);   // "", "/", "/slug/x"
  if (rest === "") return { segs: [], slash: false };
  const pieces = rest.slice(1).split("/");
  const slash = pieces[pieces.length - 1] === "";
  if (slash) pieces.pop();
  const segs: string[] = [];
  for (const p of pieces) {
    let s: string;
    try { s = decodeURIComponent(p); } catch { return null; }
    if (!s || s === "." || s === ".." || s.startsWith(".") || /[/\\\0:]/.test(s)) return null;
    segs.push(s);
  }
  return { segs, slash };
}

// ---- the page ----

const markSvg = brand("xl-icono-midnight.svg")
  .replace(/^<svg\b/, '<svg class="mark" aria-hidden="true" focusable="false"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "")
  .replace(/fill="#1C1C1C"/gi, 'fill="currentColor"');
const icon = brand("somi-xl-icon.svg");
const favicon = icon ? `data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}` : "";

// Lucide (ISC): arrow-left, arrow-up-right, moon, sun.
const BACK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>';
const OUT = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
const MOON = '<svg class="ic moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
const SUN = '<svg class="ic sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';

const STYLE = `
:root{color-scheme:light;--bg:#f7f6f2;--raised:#ffffff;--quiet:#efeee9;--text:#1c1c1c;--muted:#6b6b6b;--line:#e3e1db;
  --line-2:#d9d6ce;--fill:#1c1c1c;--fill-ink:#ffffff;--fill-hover:#333333;--ring:#c8371f;--shadow:28 28 28;
  --glow:color-mix(in oklab,#d9eae3 75%,transparent);--glow-2:color-mix(in oklab,#f7b8d9 22%,transparent)}
:root[data-theme="dark"]{color-scheme:dark;--bg:#111111;--raised:#1c1c1c;--quiet:#252525;--text:#ffffff;--muted:#a3a3a3;
  --line:#383838;--line-2:#4a4a4a;--fill:#ffffff;--fill-ink:#1c1c1c;--fill-hover:#e6e6e6;--ring:#f9753a;--shadow:0 0 0;
  --glow:color-mix(in oklab,#481314 70%,transparent);--glow-2:color-mix(in oklab,#8ddac7 10%,transparent)}
*{box-sizing:border-box}
html{background:var(--bg)}
body{margin:0;background:var(--bg);color:var(--text);
  font:15px/1.5 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}
:focus-visible{outline:2px solid var(--ring);outline-offset:3px}
.ic{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:16px;top:-60px;z-index:50;padding:10px 16px;border-radius:9999px;background:var(--fill);color:var(--fill-ink);text-decoration:none}
.skip:focus{top:12px}

.top{position:relative;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px 20px 0}
.lock{display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none;border-radius:9999px}
.mark{display:block;height:22px;width:auto}
.words{font-weight:300;font-size:14px;line-height:1;white-space:nowrap}
.acts{display:flex;align-items:center;gap:8px}
.chip,.pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 18px;border-radius:9999px;
  font:inherit;font-size:14px;font-weight:600;line-height:1;text-decoration:none;white-space:nowrap;cursor:pointer;
  transition:background 160ms cubic-bezier(.23,1,.32,1),transform 90ms cubic-bezier(.23,1,.32,1)}
.chip{border:1px solid var(--line-2);background:var(--raised);color:var(--text)}
.chip:hover{background:var(--quiet)}
.pill{border:0;background:var(--fill);color:var(--fill-ink)}
.pill:hover{background:var(--fill-hover)}
.chip:active,.pill:active{transform:scale(.97)}
.round{display:grid;place-items:center;width:40px;height:40px;padding:0;border:1px solid var(--line-2);border-radius:9999px;
  background:var(--raised);color:var(--text);cursor:pointer}
.round:hover{background:var(--quiet)}
.tema .sun{display:none}
:root[data-theme="dark"] .tema .sun{display:block}
:root[data-theme="dark"] .tema .moon{display:none}

/* The header without the wheel: phones, touch screens, reduced motion, no JS. */
.rueda{position:relative}
.centro{position:relative;z-index:5;display:grid;justify-items:start;gap:0;max-width:640px;padding:48px 20px 8px}
h1{margin:0;font-size:clamp(40px,9vw,56px);font-weight:300;line-height:1.05;letter-spacing:-.03em;text-wrap:balance}
.intro{margin:16px 0 0;max-width:42ch;color:var(--muted);font-size:16px;text-wrap:pretty}
.centro .pill{margin-top:28px;height:48px;padding:0 24px;font-size:15px}
.escena,.activa,.indice,.pista{display:none}
.pronto{display:inline-block;margin:0 0 20px;padding:6px 12px;border-radius:9999px;background:var(--quiet);
  box-shadow:inset 0 0 0 1px var(--line);color:var(--muted);font-size:12px;font-weight:600}

/* The list: the real content, for everyone and every screen reader. */
.todas{padding:40px 20px 24px}
.todas h2{margin:0 0 20px;font-size:22px;font-weight:300;letter-spacing:-.02em}
.lista{list-style:none;margin:0;padding:0;display:grid;gap:36px}
.plantilla{display:grid;gap:0}
.foto{display:block;position:relative;overflow:hidden;aspect-ratio:4/5;border-radius:20px;background:var(--quiet);
  box-shadow:inset 0 0 0 1px var(--line),0 12px 32px -18px rgb(var(--shadow) / .35)}
.foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0}
.foto .sin{position:absolute;inset:0;display:grid;place-items:center;padding:24px;color:var(--muted);font-size:18px;font-weight:300;text-align:center}
.plantilla h3{margin:18px 0 0;font-size:22px;font-weight:300;letter-spacing:-.02em;line-height:1.2}
.plantilla p{margin:6px 0 0;color:var(--muted);text-wrap:pretty}
.botones{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.plantilla .etiqueta{justify-self:start;margin:10px 0 0;padding:4px 10px;border-radius:9999px;background:var(--quiet);
  box-shadow:inset 0 0 0 1px var(--line);color:var(--muted);font-size:12px;font-weight:600;line-height:1.4}

/* Made to order: the same cards, in their own group under the templates. */
.medida{padding:40px 20px 24px}
.medida h2{margin:0;font-size:22px;font-weight:300;letter-spacing:-.02em}
.medida .nota{margin:8px 0 20px;max-width:52ch;color:var(--muted);text-wrap:pretty}
footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:32px 20px 40px;color:var(--muted);font-size:13px}
footer a{color:var(--text);font-weight:600;text-underline-offset:3px}
.pie{display:flex;flex-wrap:wrap;gap:12px 24px}

@media (max-width:419px){.words{display:none}}
@media (min-width:640px){
  .foto{aspect-ratio:16/10}
  .top{padding:28px 40px 0}
  .centro{padding:72px 40px 8px}
  .todas,.medida{padding:56px 40px 24px}
  .lista{grid-template-columns:repeat(2,minmax(0,1fr));gap:48px 32px}
  footer{padding:40px}
}
@media (min-width:1280px){.todas,.medida,.centro,footer{max-width:1360px;margin-inline:auto}}

/* The wheel, from 1024px with a mouse and motion allowed. JS adds .rueda-on to <html>. */
.rueda-on .top{position:absolute;inset:0 0 auto}
.rueda-on .rueda{height:100svh;min-height:640px;overflow:hidden;
  background:radial-gradient(42% 52% at 50% 50%,var(--glow),transparent 72%),radial-gradient(30% 40% at 62% 58%,var(--glow-2),transparent 70%)}
.rueda-on .centro{position:absolute;inset:0;max-width:none;margin:0;padding:0;display:grid;place-content:center;justify-items:center;
  text-align:center;pointer-events:none}
.rueda-on .centro>*{pointer-events:auto}
.rueda-on .centro h1{max-width:6.4em;font-size:clamp(44px,4.4vw,64px)}
.rueda-on .centro .intro{max-width:30ch;margin-top:14px;font-size:15px}
.rueda-on .centro .pill{margin-top:24px}
.rueda-on .escena{display:block;position:absolute;inset:0;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.rueda-on .escena.arrastra{cursor:grabbing}
.giro{position:absolute;top:50%;left:50%;transform-style:preserve-3d}
.carta{position:absolute;top:0;left:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;will-change:transform,opacity}
.cara{position:relative;display:block;width:100%;height:100%;overflow:hidden;border-radius:14px;background:var(--quiet);
  box-shadow:inset 0 0 0 1px var(--line),0 22px 44px -20px rgb(var(--shadow) / .45)}
.cara img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;pointer-events:none}
.cara .sin{position:absolute;inset:0;display:grid;place-items:center;padding:12px;color:var(--muted);font-size:14px;text-align:center}
.rueda-on .activa{display:grid;position:absolute;z-index:6;left:max(40px,5vw);top:50%;transform:translateY(-50%);
  width:min(24vw,340px);opacity:0}
.activa .nombre{margin:0;font-size:clamp(30px,2.6vw,42px);font-weight:300;line-height:1.08;letter-spacing:-.03em;text-wrap:balance}
.activa .linea{margin:12px 0 0;color:var(--muted);text-wrap:pretty}
.activa .botones{margin-top:22px}
.rueda-on .indice{display:block;position:absolute;z-index:6;right:max(40px,3vw);top:50%;transform:translateY(-50%);text-align:right}
.indice ol{list-style:none;margin:0;padding:0;display:grid;gap:2px;justify-items:end}
.indice button{padding:6px 12px;border:0;border-radius:9999px;background:transparent;color:var(--muted);font:inherit;font-size:14px;
  cursor:pointer;transition:color 160ms ease,background 160ms ease}
.indice button:hover{color:var(--text);background:color-mix(in oklab,var(--quiet) 80%,transparent)}
.indice button[aria-current="true"]{color:var(--text);font-weight:600}
.rueda:not(.abierta) .indice button[aria-current="true"]{font-weight:400;color:var(--muted)}
.rueda-on .pista{display:block;position:absolute;z-index:6;right:max(52px,calc(3vw + 12px));bottom:32px;max-width:220px;margin:0;
  text-align:right;color:var(--muted);font-size:12px;opacity:0}
.rueda-on .abierta .pista{opacity:1}
.rueda-on .todas{padding-top:72px}

@media (prefers-reduced-motion:reduce){.chip,.pill,.indice button{transition:none}.chip:active,.pill:active{transform:none}}
`;

// The wheel. Constants and place() follow CrafterUI's works-wheel.tsx (MIT, notice at the top of this file); the rest
// is written for this page: one rAF pass that stops when the wheel is at rest, wheel and drag and keys, the index.
const SCRIPT = `(function(){
var d=document,html=d.documentElement,tb=d.querySelector(".tema"),meta=d.querySelector('meta[name="theme-color"]');
function label(){var dark=html.dataset.theme==="dark";tb.setAttribute("aria-label",dark?"Cambiar a modo claro":"Cambiar a modo oscuro");
if(meta)meta.setAttribute("content",dark?"#111111":"#f7f6f2")}
tb.addEventListener("click",function(){var t=html.dataset.theme==="dark"?"light":"dark";html.dataset.theme=t;
try{localStorage.setItem("somi-xl-theme",t)}catch(e){}label()});label();

var S=d.querySelector(".rueda"),src=d.getElementById("datos");if(!S||!src)return;
var data=JSON.parse(src.textContent),count=data.length;if(!count)return;
var esc=S.querySelector(".escena"),giro=S.querySelector(".giro"),centro=S.querySelector(".centro"),act=S.querySelector(".activa"),
cards=[].slice.call(S.querySelectorAll(".carta")),idx=[].slice.call(S.querySelectorAll(".indice button")),
abrir=d.getElementById("abrir"),N=cards.length,
nombre=act.querySelector(".nombre"),linea=act.querySelector(".linea"),vivo=act.querySelector(".vivo"),quiero=act.querySelector(".quiero");
var CARD_H=.38,CARD_MAX_W=.32,RATIO=1.5,STEP=40,DRUM=2.22,LENS=2.7,RING_R=1.14,BOW=1.82,CULL=1.6,WHEEL_UNITS=900,DRAG_UNITS=420,SETTLE=140,EASE=.12;
var wide=matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)"),still=matchMedia("(prefers-reduced-motion: reduce)");
var on=false,turn=0,target=0,active=-1,frame=0,M=null,settle=0,base=null,lock=0;
function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
function rad(x){return x*Math.PI/180}
function place(ringDeg,drumDeg,m){return "translateX("+(m*-M.bow*(1-Math.cos(rad(drumDeg))))+"px) rotateZ("+((1-m)*ringDeg)+"deg) translateY("+(-(1-m)*M.ringR)+"px) rotateX("+(m*drumDeg)+"deg) translateZ("+(m*M.drumR)+"px)"}
function measure(){var w=S.clientWidth,h=S.clientHeight,cw=Math.min(h*CARD_H*RATIO,w*CARD_MAX_W),ch=cw/RATIO;
M={cw:cw,ch:ch,ringR:Math.min(ch*RING_R,h*.36),drumR:ch*DRUM,bow:ch*BOW,depth:ch*LENS};
M.ringScale=clamp(2*Math.PI*M.ringR/N*.8/cw,.16,1);esc.style.perspective=M.depth+"px";
cards.forEach(function(c){c.style.width=cw+"px";c.style.height=ch+"px";c.style.marginLeft=-cw/2+"px";c.style.marginTop=-ch/2+"px"})}
function show(i){if(i===active)return;active=i;var p=data[i];nombre.textContent=p.nombre;linea.textContent=p.linea;
vivo.href="/plantillas/"+p.slug+"/";vivo.querySelector(".sr").textContent=" "+p.nombre+" (se abre en otra pestaña)";
quiero.href="/cotizar?plantilla="+encodeURIComponent(p.slug);quiero.querySelector(".sr").textContent=" "+p.nombre;
idx.forEach(function(b,k){b.setAttribute("aria-current",k===i?"true":"false")})}
function draw(){frame=0;var gap=target-turn;if(Math.abs(gap)<5e-4)turn=target;else turn+=gap*EASE;
var m=clamp(turn,0,1),pos=Math.max(0,turn-1);giro.style.transform="translateZ("+(-m*M.drumR)+"px)";
for(var k=0;k<N;k++){var c=cards[k],real=k<count,dd=k-pos;c.style.transform=place(k*360/N,-dd*STEP,m);
c.style.opacity=real?(m>.5&&Math.abs(dd)>CULL?"0":"1"):String(Math.max(0,1-2.2*m));
c.style.zIndex=String(real?Math.round(100-Math.abs(dd)*2):10);
c.firstElementChild.style.transform="scale("+(M.ringScale+(1-M.ringScale)*m)+")"}
centro.style.opacity=String(clamp(1-m*1.6,0,1));act.style.opacity=String(clamp((m-.55)/.45,0,1));
show(clamp(Math.round(pos),0,count-1));if(turn!==target)frame=requestAnimationFrame(draw)}
function kick(){if(on&&!frame)frame=requestAnimationFrame(draw)}
function state(){var open=target>=.5;S.classList.toggle("abierta",open);centro.inert=open;act.inert=!open}
function to(n){target=clamp(n,0,count);state();kick()}
function step(dir){var r=Math.round(target),n=clamp(r+dir,0,count);if(n===r)return false;to(n);
if(idx.indexOf(d.activeElement)>=0&&n>0)idx[n-1].focus({preventScroll:true});else if(n===0&&abrir)abrir.focus({preventScroll:true});return true}
function mode(){var want=wide.matches&&!still.matches;if(want===on){if(on){measure();kick()}return}on=want;html.classList.toggle("rueda-on",on);
if(on){measure();turn=target;frame=0;kick();state()}else{if(frame)cancelAnimationFrame(frame);frame=0;centro.inert=false;act.inert=true;
centro.style.opacity="";S.classList.remove("abierta")}}
S.addEventListener("wheel",function(e){if(!on||window.scrollY>4)return;var dy=e.deltaY*(e.deltaMode===1?40:1);if(!dy)return;
var now=Date.now();if(now<lock){e.preventDefault();return}
// the ring: the first notch down opens the drum
if(target<1){if(dy>0){e.preventDefault();to(1);lock=now+450}return}
// the last template at the front: the page scrolls on to the list
var r=Math.round(target);if(dy>0&&r>=count&&base===null)return;
e.preventDefault();if(base===null)base=r;var next=target+dy/WHEEL_UNITS;
// up past the first template: back to the ring
if(next<1&&base<=1){clearTimeout(settle);base=null;to(0);lock=now+450;return}
to(clamp(next,1,count));clearTimeout(settle);
// a gesture has no end of its own: settle on a template, at least one away once it moved a little
settle=setTimeout(function(){var diff=target-base,q=Math.round(target);
to(Math.abs(diff)<.08?base:diff>0?Math.max(q,base+1):Math.min(q,base-1));base=null},SETTLE)},{passive:false});
var y0=null,moved=0;
esc.addEventListener("pointerdown",function(e){if(!on||e.button!==0)return;y0=e.clientY;moved=0;esc.setPointerCapture(e.pointerId);esc.classList.add("arrastra")});
esc.addEventListener("pointermove",function(e){if(y0===null)return;var dy=y0-e.clientY;moved+=Math.abs(dy);y0=e.clientY;
if(target>=1)to(Math.max(1,target+dy/DRAG_UNITS));else if(moved>24&&dy>0)to(1)});
esc.addEventListener("pointerup",function(e){if(y0===null)return;y0=null;esc.classList.remove("arrastra");
if(moved<6){var c=d.elementFromPoint(e.clientX,e.clientY),card=c&&c.closest&&c.closest(".carta");
if(card){var i=Number(card.dataset.i);if(target>=1&&i===active&&Math.abs(target-1-i)<.01)window.open("/plantillas/"+data[i].slug+"/","_blank","noopener");else to(i+1)}}
else if(target>=1)to(Math.round(target))});
esc.addEventListener("pointercancel",function(){y0=null;esc.classList.remove("arrastra");if(target>=1)to(Math.round(target))});
idx.forEach(function(b,k){b.addEventListener("click",function(){to(k+1)})});
if(abrir)abrir.addEventListener("click",function(e){if(!on)return;e.preventDefault();to(1);if(idx[0])idx[0].focus({preventScroll:true})});
d.addEventListener("keydown",function(e){if(!on||e.altKey||e.ctrlKey||e.metaKey)return;var t=e.target;
if(t&&t.closest&&(t.closest(".todas,.medida")||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
if(window.scrollY>S.offsetHeight*.5)return;var k=e.key,done=false;
if(k==="ArrowDown"||k==="ArrowRight")done=step(1);else if(k==="ArrowUp"||k==="ArrowLeft")done=step(-1);
else if(k==="Home"&&target>=1){to(1);done=true}else if(k==="End"&&target>=1){to(count);done=true}
else if(k==="Escape"&&target>=.5){to(0);if(abrir)abrir.focus({preventScroll:true});done=true}
if(done)e.preventDefault()});
addEventListener("resize",mode);if(wide.addEventListener){wide.addEventListener("change",mode);still.addEventListener("change",mode)}
show(0);mode()})();`;

/** The showcase. `covers` says which cover files exist, so a missing one is a plain card, not a broken image.
 *  Templates make the wheel and "Todas las plantillas"; made-to-order entries (grupo "medida") get their own group
 *  below, "Hecho a la medida", with "Cotizar algo así" instead of "Comprar". No medida entries, no group. */
export function showcasePage(catalog: Plantilla[], covers: (file: string) => boolean): string {
  const list = catalog.filter((p) => p.grupo !== "medida");
  const medida = catalog.filter((p) => p.grupo === "medida");
  const desk = (p: Plantilla) => `${p.slug}-escritorio.webp`;
  const phone = (p: Plantilla) => `${p.slug}-telefono.webp`;
  const vivo = (p: Plantilla) => `/plantillas/${p.slug}/`;
  const quiero = (p: Plantilla) => `/cotizar?plantilla=${encodeURIComponent(p.slug)}`;
  const links = (p: Plantilla) => `<div class="botones">
<a class="chip" href="${vivo(p)}" target="_blank" rel="noopener">Ver en vivo<span class="sr"> ${esc(p.nombre)} (se abre en otra pestaña)</span>${OUT}</a>
<a class="pill" href="${quiero(p)}">${p.grupo === "medida" ? `Cotizar algo así<span class="sr">, como ${esc(p.nombre)}</span>`
    : `Comprar<span class="sr"> ${esc(p.nombre)}</span>`}</a></div>`;

  // the ring wants enough cards to read as a closed loop: the real ones first, then decorative repeats
  const ring = list.length ? Array.from({ length: Math.max(list.length, Math.min(12, list.length * 3)) }, (_, k) => list[k % list.length]) : [];
  const card = (p: Plantilla, k: number) => `<div class="carta" data-i="${k % list.length}"><span class="cara">${covers(desk(p))
    ? `<img src="/plantillas/portadas/${desk(p)}" alt="" loading="lazy" decoding="async" draggable="false">`
    : `<span class="sin">${esc(p.nombre)}</span>`}</span></div>`;

  const item = (p: Plantilla, i: number) => {
    const pic = covers(desk(p))
      ? `<picture>${covers(phone(p)) ? `<source media="(max-width: 639px)" srcset="/plantillas/portadas/${phone(p)}">` : ""}<img src="/plantillas/portadas/${desk(p)}" alt="" loading="${i < 2 ? "eager" : "lazy"}" decoding="async"></picture>`
      : `<span class="sin" aria-hidden="true">${esc(p.nombre)}</span>`;
    return `<li><article class="plantilla" aria-labelledby="p-${p.slug}">
<a class="foto" href="${vivo(p)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${pic}</a>
<h3 id="p-${p.slug}">${esc(p.nombre)}</h3>
${p.etiqueta ? `<p class="etiqueta">${esc(p.etiqueta)}</p>` : ""}
${p.linea ? `<p>${esc(p.linea)}</p>` : ""}
${links(p)}
</article></li>`;
  };

  const hecho = medida.length ? `
<section class="medida" id="medida" aria-labelledby="medida-t">
<h2 id="medida-t">Hecho a la medida</h2>
<p class="nota">Ejemplos de sitios que Somi construye a la medida para cada marca.</p>
<ul class="lista">${medida.map((p, i) => item(p, list.length ? 2 : i)).join("\n")}</ul>
</section>` : "";

  const first = list[0];
  const body = (list.length ? `<section class="rueda" aria-labelledby="titulo">
<div class="escena" aria-hidden="true"><div class="giro">${ring.map(card).join("")}</div></div>
<div class="centro"><h1 id="titulo">Plantillas web de Somi</h1>
<p class="intro">Sitios web listos para adaptar a tu marca. Mira cada plantilla en vivo y pide la tuya.</p>
<a class="pill" id="abrir" href="#todas">Ver plantillas</a></div>
<div class="activa" aria-live="polite" inert>
<p class="nombre">${esc(first.nombre)}</p><p class="linea">${esc(first.linea)}</p>
<div class="botones"><a class="chip vivo" href="${vivo(first)}" target="_blank" rel="noopener">Ver en vivo<span class="sr"> ${esc(first.nombre)} (se abre en otra pestaña)</span>${OUT}</a>
<a class="pill quiero" href="${quiero(first)}">Comprar<span class="sr"> ${esc(first.nombre)}</span></a></div></div>
<nav class="indice" aria-label="Elegir plantilla en la rueda"><ol>${list.map((p, i) =>
  `<li><button type="button" aria-current="${i === 0 ? "true" : "false"}">${esc(p.nombre)}</button></li>`).join("")}</ol></nav>
<p class="pista" aria-hidden="true">Gira con la rueda del mouse o con las flechas. Abajo están todas.</p>
</section>
<section class="todas" id="todas" aria-labelledby="todas-t" tabindex="-1">
<h2 id="todas-t">Todas las plantillas</h2>
<ol class="lista">${list.map(item).join("\n")}</ol>
</section>
<script type="application/json" id="datos">${JSON.stringify(list.map(({ slug, nombre, linea }) => ({ slug, nombre, linea }))).replace(/</g, "\\u003c")}</script>`
    : `<section class="rueda" aria-labelledby="titulo"><div class="centro">
<p class="pronto">Pronto</p>
<h1 id="titulo">Plantillas web de Somi</h1>
<p class="intro">Estamos preparando las plantillas. Muy pronto podrás verlas aquí, en vivo.</p>
<a class="pill" href="/">Volver al inicio</a></div></section>`) + hecho;

  return `<!doctype html><html lang="es" data-theme="light"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="theme-color" content="#f7f6f2">
<title>Plantillas web de Somi</title>
<meta name="description" content="Plantillas web de Somi: míralas en vivo y pide la tuya.">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="SOMI XL">
<meta property="og:title" content="Plantillas web de Somi"><meta property="og:description" content="Plantillas web de Somi: míralas en vivo y pide la tuya.">
<meta property="og:url" content="${esc(SITE)}/plantillas">${shareImageTags()}
<meta name="twitter:card" content="${shareImageTags() ? "summary_large_image" : "summary"}">
<link rel="canonical" href="${esc(SITE)}/plantillas">
${FAVICON_LINK}${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/mwl5cya.css" media="print" onload="this.media='all'">
<script>try{if(localStorage.getItem("somi-xl-theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}</script>
<style>${STYLE}</style>
</head><body>
<a class="skip" href="#${list.length ? "todas" : "titulo"}">Saltar a la lista de plantillas</a>
<header class="top"><a class="lock" href="/">${markSvg}<span class="words">Somi Extended Library</span><span class="sr">, volver al inicio</span></a>
<div class="acts"><a class="chip" href="/">${BACK}Volver</a>
<button class="round tema" type="button" aria-label="Cambiar a modo oscuro">${MOON}${SUN}</button></div></header>
<main>
${body}
</main>
<footer><span>Hecho por Somi</span><span class="pie"><a href="https://somi.city/privacy">Aviso de privacidad</a><a href="/">Volver al inicio</a></span></footer>
<script>${SCRIPT}</script>
</body></html>`;
}

const NOT_FOUND = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>No encontramos esta página</title><style>body{margin:0;min-height:100svh;display:grid;place-content:center;gap:16px;padding:24px;
background:#f7f6f2;color:#1c1c1c;font:15px/1.5 "Segoe UI",system-ui,sans-serif;text-align:center}h1{margin:0;font-size:32px;font-weight:300;letter-spacing:-.02em}
p{margin:0;color:#6b6b6b}a{justify-self:center;display:inline-flex;align-items:center;height:40px;padding:0 18px;border-radius:9999px;
background:#1c1c1c;color:#fff;font-weight:600;text-decoration:none}a:focus-visible{outline:2px solid #c8371f;outline-offset:3px}</style></head>
<body><h1>No encontramos esta página</h1><p>Puede que el enlace esté mal escrito o que la plantilla ya no exista.</p>
<a href="/plantillas">Ver las plantillas</a></body></html>`;

// ---- the handler ----

/** The /plantillas routes over `root` (a folder with catalogo.json, portadas/ and <slug>/vista/). */
export function plantillasPublicas(root = process.env.FREEFIELD_PLANTILLAS?.trim() || join(REPO, "plantillas")) {
  root = resolve(root);
  // rebuilt when catalogo.json changes or a cover is added or removed, so new content shows without a restart
  let cached: { mtime: string; list: Plantilla[]; page: string } | null = null;
  const stamp = (p: string) => { try { return statSync(p).mtimeMs; } catch { return -1; } };
  const catalog = () => {
    const mtime = `${stamp(join(root, "catalogo.json"))}:${stamp(join(root, "portadas"))}`;
    if (!cached || cached.mtime !== mtime) {
      const list = readCatalog(root);
      cached = { mtime, list, page: showcasePage(list, (f) => isFile(join(root, "portadas", f))) };
    }
    return cached;
  };

  const head = (res: ServerResponse, status: number, headers: Record<string, string | number>) =>
    res.writeHead(status, { "x-content-type-options": "nosniff", ...headers });
  const notFound = (req: IncomingMessage, res: ServerResponse) => {
    head(res, 404, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(req.method === "HEAD" ? undefined : NOT_FOUND);
    return true;
  };
  const redirect = (res: ServerResponse, to: string, extra: Record<string, string> = {}) => {
    head(res, 301, { location: to, "cache-control": PAGE_CACHE, ...extra });
    res.end();
    return true;
  };
  const file = (req: IncomingMessage, res: ServerResponse, path: string, cache: string, extra: Record<string, string> = {}) => {
    const size = statSync(path).size;
    const type = TYPES[extname(path).toLowerCase()] ?? "application/octet-stream";
    // A video comes in byte ranges, and Vercel's edge (in front of xl.somi.city) would keep the first range it saw
    // and hand that piece to every later request for the URL. Browsers may keep it; the edge may not.
    const base = { "content-type": type, "cache-control": cache, "accept-ranges": "bytes", ...extra,
      ...(type === "video/mp4" ? { "cdn-cache-control": "no-store", "vercel-cdn-cache-control": "no-store" } : {}) };
    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ""));
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start > end || start >= size) {
        head(res, 416, { "content-range": `bytes */${size}` });
        res.end();
        return true;
      }
      head(res, 206, { ...base, "content-length": end - start + 1, "content-range": `bytes ${start}-${end}/${size}` });
      if (req.method === "HEAD") res.end();
      else createReadStream(path, { start, end }).pipe(res);
      return true;
    }
    head(res, 200, { ...base, "content-length": size });
    if (req.method === "HEAD") res.end();
    else createReadStream(path).pipe(res);
    return true;
  };

  /** Answers the request and returns true when it is under /plantillas; false leaves it to the studio. */
  return async function plantillas(req: IncomingMessage, res: ServerResponse, parts: string[], url: URL): Promise<boolean> {
    // the raw path, before the URL parser resolves its dot segments
    const raw = (req.url ?? "/").split(/[?#]/)[0];
    const ours = /^\/plantillas(\/|$)/.test(raw);
    if (!ours && parts[0] !== "plantillas") return false;
    if (!ours) return notFound(req, res);   // "//plantillas", "/x/../plantillas": not a path we hand out
    const method = (req.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      head(res, 405, { allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
      res.end("Método no permitido.");
      return true;
    }
    const got = segments(raw);
    if (!got) return notFound(req, res);
    const { segs, slash } = got;
    const { list, page } = catalog();

    if (segs.length === 0) {
      const body = Buffer.from(page);
      head(res, 200, { "content-type": "text/html; charset=utf-8", "content-length": body.byteLength, "cache-control": PAGE_CACHE,
        "referrer-policy": "strict-origin-when-cross-origin" });
      res.end(method === "HEAD" ? undefined : body);
      return true;
    }

    if (segs[0] === "portadas") {
      const cover = segs.length === 2 && !slash ? COVER.exec(segs[1]) : null;
      if (!cover || !list.some((p) => p.slug === cover[1])) return notFound(req, res);
      const dir = join(root, "portadas"), path = join(dir, segs[1]);
      if (!isFile(path) || !inside(dir, path)) return notFound(req, res);
      return file(req, res, path, ASSET_CACHE);
    }

    const slug = segs[0];
    if (!SLUG.test(slug) || !list.some((p) => p.slug === slug)) return notFound(req, res);
    const vista = join(root, slug, "vista");
    if (!isDir(vista)) return notFound(req, res);
    const search = url.search;
    if (segs.length === 1 && !slash) return redirect(res, `/plantillas/${slug}/${search}`, NOINDEX);

    let path = join(vista, ...segs.slice(1));
    if (isDir(path)) {
      if (!inside(vista, path)) return notFound(req, res);
      if (!slash) return redirect(res, `${raw}/${search}`, NOINDEX);
      path = join(path, "index.html");
    } else if (slash) {
      return notFound(req, res);
    } else if (!isFile(path) && !extname(path) && isFile(`${path}.html`)) {
      path = `${path}.html`;   // a static export's /about is about.html
    }
    if (!isFile(path) || !inside(vista, path)) return notFound(req, res);
    const hashed = segs[1] === "_next" && segs[2] === "static";
    const html = /\.html?$/i.test(path);
    return file(req, res, path, hashed ? HASHED_CACHE : html ? PAGE_CACHE : ASSET_CACHE, NOINDEX);
  };
}

/** The handler server.ts uses: the root from FREEFIELD_PLANTILLAS, else <repo>/plantillas. */
export const plantillas = plantillasPublicas();
