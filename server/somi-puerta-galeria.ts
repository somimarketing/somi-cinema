// The public home, signed out at / (somi-puerta.ts serves it through chooser()):
// a calm light page built like a design-awards gallery. Only the layout grammar is borrowed; the words, marks and type
// are Somi's.
//   top bar     XL icono and name, a search field that filters the cards, quiet links (Plantillas, Generar, Cotizar,
//               Contenido), the cart and "Entrar"; on a narrow screen the links go behind a round menu button
//   hero        a showcase where the templates take turns (DESTACADAS below), in the proportions of an awards page's
//               site of the day: a centred meta row with only the date boxed, the name in its own display face from
//               the XL kit, "por somi", its site in a browser frame most of the page wide, "Ver en vivo" and "Comprar";
//               dots and a counter to jump, a next arrow. A phone keeps every piece, closer. In the frame plays the
//               site's first 10 seconds (plantillas/portadas/<slug>-video.mp4, tools/plantillas_videos.mjs), and its
//               turn lasts as long; only the slide on show loads and plays, the next one loads a little ahead.
//   Plantillas  the templates with a cover each; hovering a cover plays a short scroll of the site
//   Hecho a la medida, Crea con IA, ¿Tienes un proyecto?
// Every template comes from plantillas/catalogo.json and shows only once its desktop cover exists. The scroll strips
// are plantillas/portadas/<slug>-recorrido.webp (six screens, stitched); without one a card keeps its still cover, and
// a hero slide without its video plays the strip instead.
// Light only, by the owner's brief. Reduced motion: nothing scrolls, plays or turns by itself, covers stay still and the
// hero shows each site's cover (the same with the browser saving data); the dots still switch the showcase by hand.
// The hover strips load only where a mouse can show them.

import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { IC, MARK, SOMI, shell } from "./somi-puerta.ts";

const RAIZ = process.env.FREEFIELD_PLANTILLAS ?? fileURLToPath(new URL("../plantillas/", import.meta.url));
const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// One short category per site, for the chip and the hero's meta row.
const CATEGORIA: Record<string, string> = {
  "arquitectura-studio": "Arquitectura e interiores", "altiva-corporativa": "Corporativo",
  "paleta-mercado-arte": "Arte", odonta: "Clínica dental", savia: "Nutrición", verda: "Farmacia", torre: "Oficinas corporativas",
  orilla: "Bienes raíces", salitre: "Restaurante", "agente-ia": "Agente de IA", nacar: "Dental y estética",
  ladera: "Casas modulares", "grupo-vejar": "Logística portuaria", "grupo-vejar-puerto": "Logística portuaria", "ruta-sonora": "Turismo",
};

// The hero showcase, in order: the one place to change it. It opens on Altiva (the owner, 3 Dec 2026), then Ladera,
// Verda, Grupo Vejar, Bienes raíces and Ruta Sonora (the owner set that order on 29 Nov 2026); the other five follow.
// Each site's name is set in a display face from the XL kit (mwl5cya), only in that heading; the rest of the page stays in Segoe UI. The owner's
// picks are Tangier, Nimbus Sans Extended and Franklin Gothic Compressed; the rest are Neue Haas Grotesk Display 700
// (Altiva and Ruta Sonora), Helvetica Neue and Franklin Gothic (Grupo Vejar and Ladera). No handwriting, light grotesk or serif italic
// here (the owner, 29 Nov 2026). Never the same face twice in a row, the
// wrap from the last back to Altiva included. `peso` and `cursiva` must be a style the kit serves (fonts.adobe.com, web
// project "Somi City · Segoe UI"). `mayusculas: false` keeps a script or swash face in its own case. Made-to-order sites
// ("Hecho a la medida") may take a turn too: their slide says so, keeps its tag (Verda's "Ejemplo en inglés") and offers
// "Cotizar algo así" instead of "Comprar". A client's own site (`"exclusivo": true` in the catalogue, Grupo Vejar) says
// "Proyecto exclusivo" and shows a greyed "No está a la venta" in place of the button. A site missing from the
// catalogue (or without a cover yet) is skipped.
const DESTACADAS: { slug: string; titulo: string; fuente: string; peso: number; cursiva?: true; mayusculas?: false }[] = [
  // 3 Dec 2026, the owner: Altiva opens the showcase and leads the Plantillas grid (first in catalogo.json); Despacho
  // legal is off the site (out of the catalogue, its folder kept in the repo).
  { slug: "altiva-corporativa", titulo: "Altiva", fuente: "neue-haas-grotesk-display", peso: 700 },
  // 29 Nov 2026, the owner: these five follow, in this order. No handwriting, light grotesk or serif italic
  // in these titles, only the faces listed here. Ruta Sonora takes Neue Haas Grotesk Display, its own site's face.
  { slug: "ladera", titulo: "Ladera", fuente: "franklin-gothic", peso: 700 },
  { slug: "verda", titulo: "Verda", fuente: "nimbus-sans-extended", peso: 700 },
  { slug: "grupo-vejar", titulo: "Grupo Vejar", fuente: "franklin-gothic", peso: 700 },
  { slug: "orilla", titulo: "Bienes raíces", fuente: "tangier", peso: 700, mayusculas: false },
  { slug: "ruta-sonora", titulo: "Ruta Sonora", fuente: "neue-haas-grotesk-display", peso: 700 },
  // the rest, in their earlier order
  { slug: "torre", titulo: "Torre", fuente: "franklin-gothic-compressed", peso: 600 },
  { slug: "paleta-mercado-arte", titulo: "Paleta", fuente: "tangier", peso: 700, mayusculas: false },
  { slug: "savia", titulo: "Savia", fuente: "nimbus-sans-extended", peso: 700 },
  { slug: "odonta", titulo: "Odonta", fuente: "helvetica-neue-lt-pro", peso: 700 },
  { slug: "arquitectura-studio", titulo: "Arquitectura", fuente: "franklin-gothic-compressed", peso: 600 },
];
// How long each one stays, in seconds: a slide with its video as long as the video (VIDEO), one without it plays its
// scroll strip for TURNO.
const TURNO = 5.5;
const VIDEO = 10;

type Sitio = { slug: string; nombre: string; linea: string; medida: boolean; exclusivo?: true; etiqueta?: string; portada: string; recorrido?: string;
  video?: { mp4: string; poster: string } };

// A re-recorded video gets a new address, so no cache anywhere keeps showing the old one: its size, in base 36.
const version = (file: string) => statSync(join(RAIZ, "portadas", file)).size.toString(36);

function sitios(): Sitio[] {
  let raw: unknown;
  try { raw = JSON.parse(readFileSync(join(RAIZ, "catalogo.json"), "utf-8").replace(/^﻿/, "")); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const out: Sitio[] = [];
  for (const e of raw as Record<string, unknown>[]) {
    const slug = e?.slug, nombre = e?.nombre, linea = e?.linea;
    if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || typeof nombre !== "string" || typeof linea !== "string") continue;
    if (!existsSync(join(RAIZ, "portadas", `${slug}-escritorio.webp`))) continue;
    out.push({
      slug, nombre, linea, medida: e.grupo === "medida",
      // `exclusivo`: a client's own site, shown but not for sale (Grupo Vejar)
      ...(e.exclusivo === true ? { exclusivo: true as const } : {}),
      ...(typeof e.etiqueta === "string" && e.etiqueta.trim() ? { etiqueta: e.etiqueta.trim() } : {}),
      portada: `/plantillas/portadas/${slug}-escritorio.webp`,
      ...(existsSync(join(RAIZ, "portadas", `${slug}-recorrido.webp`)) ? { recorrido: `/plantillas/portadas/${slug}-recorrido.webp` } : {}),
      // the hero's video and its first frame, which only count together
      ...(existsSync(join(RAIZ, "portadas", `${slug}-video.mp4`)) && existsSync(join(RAIZ, "portadas", `${slug}-video.webp`))
        ? { video: { mp4: `/plantillas/portadas/${slug}-video.mp4?v=${version(`${slug}-video.mp4`)}`,
          poster: `/plantillas/portadas/${slug}-video.webp?v=${version(`${slug}-video.webp`)}` } } : {}),
    });
  }
  return out;
}

type Destacada = { s: Sitio; titulo: string; estilo?: string };

function destacadas(lista: Sitio[]): Destacada[] {
  const plantillas = lista.filter((s) => !s.medida);
  const out = DESTACADAS.flatMap((d) => {
    const s = lista.find((p) => p.slug === d.slug);
    if (!s) return [];
    const estilo = `font-family:'${d.fuente}','segoe-ui','Segoe UI',system-ui,sans-serif;font-weight:${d.peso}`
      + (d.cursiva ? ";font-style:italic" : "") + (d.mayusculas === false ? ";text-transform:none;letter-spacing:0;line-height:1.12" : "");
    return [{ s, titulo: d.titulo, estilo }];
  });
  if (out.length) return out;
  const s = plantillas.find((p) => p.recorrido) ?? plantillas[0];
  return s ? [{ s, titulo: s.nombre.split(/[\s·,]/)[0] }] : [];
}

const dia = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Hermosillo" });   // 2026-11-29
const fecha = (d: Date) => new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Hermosillo" })
  .format(d).replace(".", "");
// read when a page is built: server/somi-puerta.ts imports this module, so its exports are not ready at load time
const marca = () => MARK.replace('class="mark"', 'class="mark g-acento"');
const somi = () => SOMI.replace('class="somi"', 'class="somi g-somi"');
// the icono's drawing fills only the lower 87% of its viewBox, so the badge crops the box to the drawing to sit centred
const avatar = () => `<span class="g-av" aria-hidden="true">${MARK.replace('class="mark"', 'class="mark g-av-mark"')
  .replace('viewBox="0 0 205 110"', 'viewBox="0 14.74 205 95.26"')}</span>`;
const svg = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const BUSCAR = svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>');   // Lucide search (ISC)
const ARRIBA = svg('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>');               // Lucide arrow-up (ISC)
const FLECHA = svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');               // Lucide arrow-right (ISC)
const MENU = svg('<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>');    // Lucide menu (ISC)
const CERRAR = svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');                 // Lucide x (ISC)
const ABAJO = svg('<path d="m6 9 6 6 6-6"/>');                                      // Lucide chevron-down (ISC)

function tarjeta(s: Sitio): string {
  const cat = CATEGORIA[s.slug] ?? "Sitio web";
  const q = `${s.nombre} ${s.linea} ${cat} ${s.etiqueta ?? ""}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return `<article class="g-card" data-q="${esc(q)}">
<a class="g-cover" href="/plantillas/${s.slug}/" target="_blank" rel="noopener">
<span class="g-still" style="background-image:url(${s.portada})"></span>${s.recorrido ? `<span class="g-run" style="--run:url(${s.recorrido})"></span>` : ""}
<span class="sr">Ver ${esc(s.nombre)} en vivo (se abre en otra pestaña)</span></a>
<div class="g-info"><p class="g-name">${avatar()}<span><b>${esc(s.nombre)}</b> <span class="g-por">por somi</span></span></p>
<span class="g-chip">${esc(s.etiqueta ?? cat)}</span></div>
${s.medida ? `<p class="g-linea">${esc(s.linea)}</p><a class="g-link" href="/cotizar?plantilla=${encodeURIComponent(s.slug)}">Cotizar algo así${FLECHA}<span class="sr"> (${esc(s.nombre)})</span></a>` : ""}
</article>`;
}

const CSS = `
:root,:root[data-theme="dark"]{color-scheme:light;--bg:#efeee9;--raised:#ffffff;--quiet:#f7f6f2;--fg:#1c1c1c;--dim:#6b6b6b;--line:#e0ded7;
  --field:#ffffff;--field-line:#dcd9d1;--primary:#1c1c1c;--on-primary:#ffffff;--focus:#c8371f;--shadow:28 28 28;
  --btn-line:1px solid #1c1c1c;--btn-hover:#e2e0da}
/* buttons in Awwwards' two colours (owner's ask, 29 Nov 2026): the dark one is a solid fill, every light one is the page
   colour with a thin dark outline and no shadow, and a step darker under the pointer (the search's fill) */
.g-up,.g-sec,.g-hero{scroll-margin-top:24px}
/* top bar */
.top{display:grid;grid-template-columns:1fr minmax(0,420px) 1fr;gap:20px;padding:18px 32px 0}
.g-search{position:relative;display:block}
/* the search in Awwwards' colours: a flat fill a step darker than the page (their #ddd on #e9e9e9, here on our warm page),
   no shadow, the icon and placeholder in the text colour */
.g-search .ic{position:absolute;left:16px;top:50%;transform:translateY(-50%);color:var(--fg);pointer-events:none}
.g-search input{width:100%;height:44px;padding:0 18px 0 44px;border:1px solid transparent;border-radius:9999px;background:#e2e0da;
  font:inherit;font-size:14px;color:var(--fg);outline:none;-webkit-appearance:none;appearance:none;transition:background-color 150ms ease}
.g-search input::placeholder{color:var(--fg);opacity:1}
@media (hover:hover){.g-search input:hover{background:#dbd9d2}}
.g-search input:focus-visible{border-color:var(--fg);outline:2px solid var(--focus);outline-offset:2px}
.g-nav{justify-self:end;display:flex;align-items:center;gap:22px}
.g-links{display:flex;align-items:center;gap:22px}
.g-nav a,.g-gen summary{font-size:14px;color:var(--fg);text-decoration:none}
.g-links a:hover,.g-gen summary:hover{text-decoration:underline;text-underline-offset:4px}
.g-nav .entrar{background:var(--primary);color:var(--on-primary);border-color:var(--primary);text-decoration:none}
.g-nav .entrar:hover{background:#333333}
/* Generar: a small choice of imágenes or videos */
.g-gen{position:relative}
.g-gen summary{display:flex;align-items:center;gap:4px;list-style:none;cursor:pointer}
.g-gen summary::-webkit-details-marker{display:none}
.g-gen summary .ic{width:14px;height:14px;transition:transform 160ms cubic-bezier(.23,1,.32,1)}
.g-gen[open] summary .ic{transform:rotate(180deg)}
.g-pop{position:absolute;top:calc(100% + 12px);left:50%;z-index:40;display:grid;min-width:190px;padding:6px;border-radius:14px;
  background:var(--raised);box-shadow:0 1px 2px rgb(28 28 28 / .06),0 18px 40px -16px rgb(28 28 28 / .3);transform:translateX(-50%)}
.g-pop a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:9px;white-space:nowrap}
.g-pop a:hover{background:var(--quiet);text-decoration:none}
.g-pop .ic{width:16px;height:16px;color:var(--dim)}
/* the round menu button and its panel, on a narrow screen */
.g-menu{display:none}
.g-menu summary{display:grid;place-items:center;width:44px;height:44px;border-radius:9999px;background:var(--bg);color:var(--fg);
  list-style:none;cursor:pointer;border:var(--btn-line);transition:background 160ms ease}
@media (hover:hover){.g-menu summary:hover{background:var(--btn-hover)}}
.g-menu summary::-webkit-details-marker{display:none}
.g-menu summary .ic{width:20px;height:20px;display:block}
.g-menu .g-x{display:none}
.g-menu[open] .g-x{display:block}.g-menu[open] .g-ham{display:none}
.g-sheet{position:absolute;left:12px;right:12px;top:calc(100% + 8px);z-index:40;display:grid;padding:8px;border-radius:18px;background:var(--raised);
  box-shadow:0 1px 2px rgb(28 28 28 / .06),0 24px 50px -20px rgb(28 28 28 / .35)}
.g-sheet a{display:flex;align-items:center;justify-content:space-between;padding:14px;border-radius:12px;font-size:17px;font-weight:600}
.g-sheet a:hover{background:var(--quiet)}
.g-sheet .ic{width:18px;height:18px;color:var(--dim)}
.g-nav summary:focus-visible{outline:2px solid var(--focus);outline-offset:3px;border-radius:9999px}
/* hero */
.g-hero{display:grid;justify-items:center;text-align:center;padding:56px max(24px,8.5vw) 0}
/* the meta row: plain words, only the date in a thin square-cornered box, all centred */
.g-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 12px;margin:0;font-size:14px;line-height:1;color:var(--fg)}
.g-meta span{white-space:nowrap}
.g-fecha{display:inline-flex;align-items:center;height:24px;padding:0 8px;border:1px solid #c4c0b7;border-radius:4px;white-space:nowrap}
.g-titulo{margin:26px 0 0;font-weight:700;font-size:clamp(64px,13vw,196px);line-height:.86;letter-spacing:-.05em;text-transform:uppercase}
/* the showcase title: one line, about 7vw (56 to 128px) so it never outweighs the site under it; the script only makes a
   long name smaller to fit (before it runs, a guess from the letter count) */
.g-titulo{white-space:nowrap;font-size:clamp(40px,min(max(56px,7vw),calc((100vw - 48px) / (var(--n,6) * .74))),128px);padding:0 .06em}
/* the showcase: the turns sit on top of each other, the one on comes in out of a blur */
.g-slides{display:grid;width:100%;justify-items:center}
.g-slide{grid-area:1/1;display:grid;justify-items:center;width:100%;min-width:0}
.g-carr .g-slide{opacity:0;visibility:hidden;filter:blur(14px);
  transition:opacity 600ms cubic-bezier(.23,1,.32,1),filter 600ms cubic-bezier(.23,1,.32,1),visibility 0s linear 600ms}
.g-carr .g-slide.is-on{opacity:1;visibility:visible;filter:none;
  transition:opacity 600ms cubic-bezier(.23,1,.32,1) 100ms,filter 700ms cubic-bezier(.23,1,.32,1) 100ms,visibility 0s}
.g-ctl{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:28px}
.g-ctl[hidden]{display:none}
.g-dots{display:flex;align-items:center}
.g-dot{display:grid;place-items:center;height:44px;padding:0 5px;border:0;background:none;cursor:pointer}
.g-dot i{position:relative;display:block;width:8px;height:8px;border-radius:9999px;background:var(--field-line);overflow:hidden;
  transition:width 300ms cubic-bezier(.23,1,.32,1)}
.g-dot:hover i{background:#bdb9b0}
.g-dot[aria-current] i{width:34px}
.g-dot i::after{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--fg);transform:scaleX(0);transform-origin:left}
.g-dot[aria-current] i::after{animation:g-llena var(--turno,${TURNO}s) linear forwards}
@keyframes g-llena{to{transform:scaleX(1)}}
.g-cuenta{min-width:5.2em;font-size:13px;color:var(--dim);font-variant-numeric:tabular-nums}
.g-cuenta b{font-weight:600;color:var(--fg)}
.g-sig{display:grid;place-items:center;width:44px;height:44px;border:var(--btn-line);border-radius:9999px;background:var(--bg);color:var(--fg);
  cursor:pointer;transition:background 160ms ease}
@media (hover:hover){.g-sig:hover{background:var(--btn-hover)}}
.g-sig .ic{width:17px;height:17px;display:block;transition:transform 200ms cubic-bezier(.23,1,.32,1)}
@media (hover:hover){.g-sig:hover .ic{transform:translateX(2px)}}
.g-sig:active{transform:scale(.96)}
.g-dot:focus-visible,.g-sig:focus-visible{outline:2px solid var(--focus);outline-offset:1px;border-radius:9999px}
/* the turn waits while the pointer is on the showcase, while keyboard focus is in it, and under the intro */
.g-carr:hover .g-dot i::after,.g-carr:has(:focus-visible) .g-dot i::after,
.intro:not(.out) ~ main .g-dot i::after{animation-play-state:paused}
/* and while its video is still coming in, in a hidden tab and with the showcase scrolled out of view, so the bar and
   the video keep together */
.g-carr.g-espera .g-dot i::after,.g-carr.g-quieto .g-dot i::after{animation-play-state:paused}
.g-by{display:flex;align-items:center;gap:10px;margin:14px 0 0;font-size:14px;color:var(--dim)}
.g-av{display:grid;place-items:center;width:30px;height:30px;border-radius:9999px;background:var(--fg);color:#ffffff;flex:none}
.g-av-mark{height:9px!important;width:auto;flex:none}
.g-somi{height:12px;width:auto;display:block;opacity:.85;color:var(--fg)}
/* the site in a browser frame, most of the page wide */
.g-media{position:relative;width:min(1600px,100%);margin-top:56px}
.g-panel{display:block;padding:10px;border-radius:16px;background:var(--raised);text-decoration:none;
  box-shadow:0 1px 2px rgb(28 28 28 / .04),0 30px 60px -30px rgb(28 28 28 / .25)}
.g-bar{display:flex;align-items:center;gap:6px;height:30px;padding:0 10px}
.g-bar i{width:9px;height:9px;border-radius:9999px;background:#dcd9d1}
.g-url{margin:0 auto;padding:3px 14px;border-radius:9999px;background:var(--quiet);font-size:11.5px;color:var(--dim)}
.g-screen{display:block;aspect-ratio:16/9;border-radius:9px;overflow:hidden;background:var(--quiet) 0 0/100% auto no-repeat}
/* the site's first 10 seconds, filling the frame; the phone's 4:3 frame crops the sides of the 16:9 video */
.g-screen video{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
.g-screen video::-webkit-media-controls-start-playback-button{display:none!important;-webkit-appearance:none}
.g-screen.run{animation:g-hero 32s cubic-bezier(.45,0,.55,1) infinite alternate}
/* the hero's site waits under the XL intro and starts once it has gone */
.intro:not(.out) ~ main .g-screen.run{animation-play-state:paused}
@keyframes g-hero{0%,18%{background-position:0 0}100%{background-position:0 100%}}
/* in the showcase each site drifts down about a screen during its turn, from the top each time it comes back */
.g-carr .g-screen.run{animation:none}
.g-carr .is-on .g-screen.run,.g-carr .is-leaving .g-screen.run{animation:g-pasa ${TURNO + 0.7}s cubic-bezier(.45,0,.55,1) both}
@keyframes g-pasa{0%,14%{background-position:0 0}100%{background-position:0 20%}}
@keyframes g-scroll{from{background-position:0 0}to{background-position:0 100%}}
.g-actions{display:flex;gap:10px;justify-content:center;margin-top:24px}
.g-pill{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 20px;border-radius:9999px;border:var(--btn-line);
  background:var(--bg);color:var(--fg);font-weight:600;font-size:14px;text-decoration:none;white-space:nowrap;
  transition:background 160ms cubic-bezier(.23,1,.32,1),transform 90ms cubic-bezier(.23,1,.32,1)}
.g-pill:hover{background:var(--btn-hover)}
.g-pill:active{transform:scale(.97)}
.g-pill.dark{background:var(--primary);border-color:var(--primary);color:var(--on-primary)}
.g-pill.dark:hover{background:#333333}
.g-pill .ic{width:16px;height:16px}
/* a client's exclusive project: the buy button greyed out and saying so */
.g-pill.g-nope{background:#e2e0da;border-color:#e2e0da;color:#8a877f;cursor:not-allowed}
.g-pill.g-nope:hover{background:#e2e0da}.g-pill.g-nope:active{transform:none}
/* sections */
.g-sec{width:min(1280px,100% - 48px);margin:140px auto 0}
.g-label{margin:0;font-size:13px;color:var(--dim)}
.g-center{text-align:center}
.g-big{display:flex;align-items:center;justify-content:center;gap:clamp(10px,1.4vw,20px);margin:12px 0 0;font-weight:700;
  font-size:clamp(40px,6vw,88px);line-height:.9;letter-spacing:-.05em;text-transform:uppercase}
.g-acento{height:clamp(18px,1.8vw,26px)!important;width:auto;flex:none}
.g-sub{margin:18px auto 0;max-width:46ch;color:var(--dim);font-size:16px;text-wrap:balance}
/* section headlines at about half their first size (owner, 29 Nov 2026: "much too big") */
.g-two{margin:10px 0 0;font-weight:700;font-size:clamp(32px,3.6vw,52px);line-height:1;letter-spacing:-.035em}
.g-head{display:flex;align-items:end;justify-content:space-between;gap:24px;flex-wrap:wrap}
.g-head .g-sub{margin:0;text-align:right;max-width:36ch}
.g-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 24px;margin-top:56px}
.g-card{display:grid;gap:14px;align-content:start}
.g-cover{position:relative;display:block;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:var(--quiet);
  box-shadow:0 1px 2px rgb(28 28 28 / .05)}
.g-still,.g-run{position:absolute;inset:0;background:0 0/100% auto no-repeat}
.g-run{opacity:0;transition:opacity 300ms ease}
/* the strip only plays under a mouse, so only there is it downloaded: a phone never showed it and fetched all of them
   anyway (about 1.7 MB), and neither does a browser saving data (.g-ahorro, set before the cards) or reduced motion */
@media (hover:hover) and (prefers-reduced-motion:no-preference){:root:not(.g-ahorro) .g-run{background-image:var(--run)}}
.g-cover:hover .g-run,.g-cover:focus-visible .g-run{opacity:1;animation:g-scroll 9s cubic-bezier(.45,0,.55,1) 200ms infinite alternate}
.g-info{display:flex;align-items:center;justify-content:space-between;gap:12px}
.g-name{display:flex;align-items:center;gap:10px;margin:0;font-size:14px;min-width:0}
.g-name b{font-weight:600}
.g-por{color:var(--dim)}
.g-chip{flex:none;padding:5px 11px;border-radius:9999px;background:var(--raised);font-size:12px;color:var(--fg);white-space:nowrap}
.g-linea{margin:0;color:var(--dim);font-size:14px;max-width:52ch}
.g-link{display:inline-flex;align-items:center;gap:8px;justify-self:start;font-weight:600;font-size:14px;color:var(--fg);text-underline-offset:4px}
.g-link .ic{width:16px;height:16px}
.g-more{margin:56px 0 0;text-align:center}
.g-vacio{margin:40px 0 0;text-align:center;color:var(--dim)}
.g-medida .g-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
/* Crea con IA */
.g-ia{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:48px}
.g-ia a{position:relative;display:flex;flex-direction:column;justify-content:space-between;min-height:340px;padding:32px;border-radius:16px;
  background:var(--primary);color:#ffffff;text-decoration:none;overflow:hidden;transition:transform 200ms cubic-bezier(.23,1,.32,1)}
.g-ia a:hover{transform:translateY(-3px)}
.g-ia .ic{width:28px;height:28px}
.g-ia b{display:block;font-weight:700;font-size:clamp(30px,3.4vw,48px);letter-spacing:-.035em;line-height:1}
.g-ia span{display:block;margin-top:12px;color:rgb(255 255 255 / .7);font-size:15px;max-width:32ch}
.g-ia .g-go{position:absolute;right:28px;top:28px;display:grid;place-items:center;width:44px;height:44px;border-radius:9999px;background:#ffffff;color:#1c1c1c}
.g-ia .g-go .ic{width:18px;height:18px}
/* closing band */
.g-band{margin:140px 0 0;padding:110px 24px;background:var(--raised);text-align:center}
.g-band h2{margin:0;font-weight:700;font-size:clamp(36px,4.6vw,64px);letter-spacing:-.04em;line-height:1}
.g-band p{margin:18px auto 0;color:var(--dim);max-width:44ch}
.g-band .g-pill{margin-top:30px}
footer{background:var(--raised);padding-top:0}
.g-up{position:fixed;left:22px;bottom:22px;z-index:49;display:grid;place-items:center;width:46px;height:46px;border:var(--btn-line);border-radius:10px;
  background:var(--bg);color:var(--fg);cursor:pointer;opacity:0;pointer-events:none;
  transition:opacity 200ms ease}
.g-up.on{opacity:1;pointer-events:auto}
@media (max-width:1100px){.top{position:relative}.g-links{display:none}.g-menu{display:block}.g-nav{gap:10px}}
@media (max-width:1000px){.g-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* a phone: every piece stays, closer together; the name fills the width, the frame goes slimmer */
@media (max-width:759px){
  .g-hero{padding:36px 16px 0}
  .g-meta{font-size:13px;gap:6px 10px}
  .g-fecha{height:26px}
  .g-titulo{margin-top:20px}
  .g-by{margin-top:12px}
  .g-media{margin-top:28px}
  .g-panel{padding:6px;border-radius:12px}
  .g-bar{height:22px;gap:5px;padding:0 6px}.g-bar i{width:7px;height:7px}.g-url{font-size:10px;padding:2px 10px}
  .g-screen{aspect-ratio:4/3;border-radius:7px}
  .g-actions{margin-top:24px}
  .g-actions .g-pill{flex:1;justify-content:center;max-width:200px}
  .g-ctl{gap:8px;margin-top:20px}.g-dot{padding:0 4px}.g-dot[aria-current] i{width:26px}
}
@media (max-width:640px){
  /* the search stays in the bar, between the mark and the menu, like on desktop */
  .top{grid-template-columns:auto minmax(0,1fr) auto;align-items:center;padding:14px 16px 0;gap:10px}
  .g-search input{height:44px;padding:0 12px 0 38px}
  .g-search .ic{left:13px}
  .g-sec{width:calc(100% - 32px);margin-top:96px}
  .g-grid,.g-medida .g-grid,.g-ia{grid-template-columns:1fr}
  .g-head .g-sub{text-align:left}
  .g-ia a{min-height:240px;padding:24px}
  .g-band{margin-top:96px;padding:72px 20px}
  .g-up{bottom:14px;left:14px}
}
@media (prefers-reduced-motion:reduce){
  .g-screen.run,.g-cover:hover .g-run,.g-cover:focus-visible .g-run{animation:none}
  .g-carr .is-on .g-screen.run,.g-carr .is-leaving .g-screen.run,.g-dot[aria-current] i::after{animation:none}
  .g-dot[aria-current] i::after{transform:none}.g-dot i,.g-sig .ic{transition:none}.g-sig:hover .ic{transform:none}
  .g-carr .g-slide,.g-carr .g-slide.is-on{transition:none;filter:none}
  .g-run{display:none}.g-ia a,.g-pill,.g-gen summary .ic{transition:none}.g-ia a:hover{transform:none}
}
`;

const SCRIPT = `<script>(function(){
var h=location.hash;if(/^#\\/./.test(h)){location.replace("/entrar"+(/^#\\/app\\/create-image/.test(h)?"?para=imagen":/^#\\/app\\/h3-video/.test(h)?"?para=video":""));return}
// the search field filters the cards as you type; on a phone, where it sits between the mark and the menu, it just says "Buscar"
var input=document.querySelector(".g-search input"),corto=matchMedia("(max-width:640px)"),
  rotulo=function(){input.placeholder=corto.matches?"Buscar":"Busca una plantilla"};rotulo();
if(corto.addEventListener)corto.addEventListener("change",rotulo);
var cards=[].slice.call(document.querySelectorAll(".g-card")),vacio=document.querySelector(".g-vacio"),
  live=document.querySelector(".g-live");
var norm=function(v){return v.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").trim()};
function filtra(){var q=norm(input.value),n=0;cards.forEach(function(c){var ok=!q||c.dataset.q.indexOf(q)>=0;c.hidden=!ok;if(ok)n++});
  document.querySelectorAll(".g-sec[data-grupo]").forEach(function(s){s.hidden=!!q&&!s.querySelector(".g-card:not([hidden])")});
  vacio.hidden=!q||n>0;if(q)vacio.textContent="Ninguna plantilla coincide con \\u201c"+input.value.trim()+"\\u201d.";
  live.textContent=q?(n?n===1?"Una coincidencia.":n+" coincidencias.":"Sin coincidencias."):""}
input.addEventListener("input",filtra);
document.querySelector(".g-search").addEventListener("submit",function(e){e.preventDefault();var s=document.getElementById("plantillas");if(s)s.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
// the Generar choice and the menu close on Escape (focus back on their button) and on a click elsewhere
var abiertos=[].slice.call(document.querySelectorAll(".g-gen,.g-menu"));
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;abiertos.forEach(function(d){if(d.open){d.open=false;d.querySelector("summary").focus()}})});
document.addEventListener("click",function(e){abiertos.forEach(function(d){if(d.open&&!d.contains(e.target))d.open=false})});
// the showcase: each name at about 7vw (56 to 128px), smaller only when it would not fit on one line
var titulos=[].slice.call(document.querySelectorAll(".g-titulo"));
var ajusta=function(){titulos.forEach(function(h){
  var t=h.firstElementChild,ancho=h.parentNode.clientWidth;h.style.fontSize="";if(!t||!ancho)return;
  var base=parseFloat(getComputedStyle(h).fontSize),w=t.getBoundingClientRect().width,tope=Math.max(56,Math.min(innerWidth*.07,128));
  if(w)h.style.fontSize=Math.min(tope,base*ancho*.96/w)+"px"})};
var cola=0,pide=function(){cancelAnimationFrame(cola);cola=requestAnimationFrame(ajusta)};
ajusta();addEventListener("resize",pide);addEventListener("load",pide);
if(document.fonts){document.fonts.ready.then(pide);document.fonts.addEventListener("loadingdone",pide)}
// a dot's bar filling up ends the turn; the dots jump, the arrow goes to the next one
var carr=document.querySelector(".g-carr");
if(carr){
  var slides=[].slice.call(carr.querySelectorAll(".g-slide")),dots=[].slice.call(carr.querySelectorAll(".g-dot")),
    vivo=carr.querySelector(".g-slides"),sig=carr.querySelector(".g-sig"),cuenta=carr.querySelector(".g-cuenta b"),actual=0,salida;
  var dos=function(n){return(n<10?"0":"")+n};
  carr.querySelector(".g-ctl").hidden=false;
  // the videos: only the slide on show has its file and plays, from the start each time it comes on; the next one
  // loads once this one is playing. Nothing plays under the intro, in a hidden tab, with the showcase out of view, under
  // reduced motion or with the browser saving data (there each slide shows its first frame only).
  var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches||!!(navigator.connection&&navigator.connection.saveData),
    vids=slides.map(function(s){return s.querySelector(".g-vid video")}),oculto=document.hidden,fuera=false,espera=0;
  var intro=function(){return !!document.querySelector(".intro:not(.out)")&&!document.documentElement.classList.contains("no-intro")};
  // standing still, a slide shows its cover: some videos open on the site's loader or an empty first frame (Ladera,
  // Ruta Sonora, Bienes raíces), which is all a still slide would otherwise show
  var carga=function(i){var v=vids[i];if(!v)return;
    if(quieto){if(v.dataset.portada&&v.getAttribute("poster")!==v.dataset.portada)v.setAttribute("poster",v.dataset.portada)}
    else if(!v.getAttribute("poster")&&v.dataset.poster)v.setAttribute("poster",v.dataset.poster);
    if(!quieto&&!v.getAttribute("src")){v.preload="auto";v.src=v.dataset.src}};
  var esperando=function(si){clearTimeout(espera);carr.classList.toggle("g-espera",si);
    if(si)espera=setTimeout(function(){carr.classList.remove("g-espera")},8000)};
  var toca=function(){
    var para=oculto||fuera;carr.classList.toggle("g-quieto",para);
    vids.forEach(function(v,i){if(v&&i!==actual&&!v.paused)v.pause()});
    var v=vids[actual];if(!v){esperando(false);return}
    carga(actual);if(quieto){carga((actual+1)%slides.length);return}
    if(para||intro()){v.pause();return}
    var p=v.play();if(p&&p.catch)p.catch(function(){esperando(false)});
  };
  vids.forEach(function(v,i){if(!v)return;
    v.addEventListener("waiting",function(){if(i===actual&&!v.paused)esperando(true)});
    v.addEventListener("playing",function(){if(i!==actual)return;esperando(false);carga((actual+1)%slides.length)});
    v.addEventListener("error",function(){if(i===actual)esperando(false)})});
  var ir=function(n,aMano){
    if(n===actual)return;
    var antes=slides[actual];antes.classList.remove("is-on");antes.classList.add("is-leaving");antes.inert=true;
    clearTimeout(salida);salida=setTimeout(function(){slides.forEach(function(s){if(!s.classList.contains("is-on"))s.classList.remove("is-leaving")})},800);
    dots[actual].removeAttribute("aria-current");
    actual=n;slides[n].classList.remove("is-leaving");slides[n].classList.add("is-on");slides[n].inert=false;
    dots[n].setAttribute("aria-current","true");cuenta.textContent=dos(n+1);
    vivo.setAttribute("aria-live",aMano?"polite":"off");
    esperando(false);if(vids[n]&&vids[n].readyState)vids[n].currentTime=0;toca();
  };
  document.addEventListener("visibilitychange",function(){oculto=document.hidden;toca()});
  if("IntersectionObserver" in window)new IntersectionObserver(function(e){fuera=!e[0].isIntersecting;toca()}).observe(carr.querySelector(".g-slides"));
  var o=document.querySelector(".intro");
  if(o&&intro()){var mira=new MutationObserver(function(){if(!intro()){mira.disconnect();toca()}});
    mira.observe(o,{attributes:true});mira.observe(o.parentNode,{childList:true})}
  toca();
  dots.forEach(function(d,i){d.addEventListener("click",function(){ir(i,true)})});
  carr.addEventListener("animationend",function(e){if(e.animationName==="g-llena"&&e.target===dots[actual].firstElementChild)ir((actual+1)%slides.length,false)});
  sig.addEventListener("click",function(){ir((actual+1)%slides.length,true)});
}
// back to top, once the hero is behind you
var up=document.querySelector(".g-up");
addEventListener("scroll",function(){up.classList.toggle("on",scrollY>700)},{passive:true});
up.addEventListener("click",function(){scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});document.querySelector(".lock").focus({preventScroll:true})});
})();</script>`;

export function galeriaPage(hoy = new Date()): string {
  const lista = sitios();
  const plantillas = lista.filter((s) => !s.medida), medida = lista.filter((s) => s.medida);
  const lista2 = destacadas(lista), varias = lista2.length > 1;
  const diapo = ({ s: t, titulo, estilo }: Destacada, i: number) => `<div class="g-slide${i === 0 ? " is-on" : ""}" id="g-d${i}"${
    varias ? ` role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${lista2.length}: ${esc(titulo)}"` : ""}${i ? " inert" : ""}>
<p class="g-meta"><span>${t.exclusivo ? "Proyecto exclusivo" : t.medida ? "Hecho a la medida" : "Plantilla destacada"}</span><time class="g-fecha" datetime="${dia(hoy)}">${fecha(hoy)}</time><span>${esc(CATEGORIA[t.slug] ?? "Sitio web")}</span>${
  t.etiqueta && !t.exclusivo ? `<span class="g-chip">${esc(t.etiqueta)}</span>` : ""}</p>
<h2 class="g-titulo" id="g-t${i}" style="--n:${[...titulo].length}${estilo ? `;${estilo}` : ""}"><span>${esc(titulo)}</span></h2>
<p class="g-by">${avatar()}<span>por</span>${somi()}</p>
<div class="g-media"><a class="g-panel" href="/plantillas/${t.slug}/" target="_blank" rel="noopener">
<span class="g-bar" aria-hidden="true"><i></i><i></i><i></i><span class="g-url">xl.somi.city/plantillas/${esc(t.slug)}</span></span>
${t.video ? `<span class="g-screen g-vid"><video muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback ${
  i === 0 ? "poster" : "data-poster"}="${t.video.poster}" data-src="${t.video.mp4}" data-portada="${t.portada}"></video></span>`
  : `<span class="g-screen${t.recorrido ? " run" : ""}" style="background-image:url(${t.recorrido ?? t.portada})"></span>`}
<span class="sr">Ver ${esc(t.nombre)} en vivo (se abre en otra pestaña)</span></a></div>
<div class="g-actions"><a class="g-pill" href="/plantillas/${t.slug}/" target="_blank" rel="noopener">Ver en vivo${IC.ir}<span class="sr"> ${esc(t.nombre)} (se abre en otra pestaña)</span></a>
${t.exclusivo ? `<span class="g-pill g-nope" aria-disabled="true">No está a la venta</span>`
  : `<a class="g-pill dark" href="/cotizar?plantilla=${encodeURIComponent(t.slug)}">${t.medida ? "Cotizar algo así" : "Comprar"}<span class="sr">${t.medida ? ", como" : ""} ${esc(t.nombre)}</span></a>`}</div>
</div>`;
  const hero = lista2.length ? `<section class="g-hero${varias ? " g-carr" : ""}" ${
    varias ? 'aria-roledescription="carrusel" aria-label="Plantillas destacadas"' : 'aria-labelledby="g-t0"'}>
<div class="g-slides" aria-live="off">${lista2.map(diapo).join("")}</div>
${varias ? `<div class="g-ctl" hidden><p class="g-cuenta" aria-hidden="true"><b>01</b> / ${String(lista2.length).padStart(2, "0")}</p>`
      + `<div class="g-dots">${lista2.map((d, i) =>
        `<button type="button" class="g-dot" aria-controls="g-d${i}" aria-label="${esc(d.titulo)}"${i === 0 ? ' aria-current="true"' : ""}${
          d.s.video ? ` style="--turno:${VIDEO}s"` : ""}><i></i></button>`).join("")}</div>`
      + `<button type="button" class="g-sig" aria-label="Siguiente plantilla">${FLECHA}</button></div>` : ""}
</section>` : "";
  const body = `<script>document.documentElement.removeAttribute("data-theme");if(navigator.connection&&navigator.connection.saveData)document.documentElement.classList.add("g-ahorro")</script>
<main>
<h1 class="sr">SOMI XL: plantillas web, imágenes y video con IA</h1>
${hero}
<section class="g-sec g-center" id="plantillas" data-grupo aria-labelledby="g-plantillas">
<p class="g-label">Nuevas</p>
<h2 class="g-big" id="g-plantillas">${marca()}<span>Plantillas</span></h2>
<p class="g-sub">Sitios listos para adaptar a tu marca. Míralos en vivo y pide el tuyo.</p>
<div class="g-grid">${plantillas.map(tarjeta).join("")}</div>
<p class="g-more"><a class="g-link" href="/plantillas">Ver todas las plantillas${FLECHA}</a></p>
</section>
<p class="g-vacio" hidden></p><p class="sr g-live" aria-live="polite"></p>
${medida.length ? `<section class="g-sec g-medida" data-grupo aria-labelledby="g-medida">
<div class="g-head"><div><p class="g-label">Proyectos</p><h2 class="g-two" id="g-medida">Hecho<br>a la medida.</h2></div>
<p class="g-sub">Sitios que Somi construye para una sola marca, desde cero.</p></div>
<div class="g-grid">${medida.map(tarjeta).join("")}</div>
</section>` : ""}
<section class="g-sec" aria-labelledby="g-ia">
<div class="g-head"><div><p class="g-label">Estudio</p><h2 class="g-two" id="g-ia">Crea<br>con IA.</h2></div>
<p class="g-sub">Entra con tu correo y empieza en segundos.</p></div>
<div class="g-ia">
<a href="/entrar?para=imagen">${IC.imagen}<div><b>Generar imágenes</b><span>Describe una idea y la convertimos en imagen.</span></div><i class="g-go">${IC.ir}</i></a>
<a href="/entrar?para=video">${IC.video}<div><b>Generar videos</b><span>Un clip corto a partir de una foto o de un texto.</span></div><i class="g-go">${IC.ir}</i></a>
</div></section>
<section class="g-band" aria-labelledby="g-proyecto">
<h2 id="g-proyecto">¿Tienes un proyecto?</h2>
<p>Cuéntanos qué necesitas y te escribimos.</p>
<a class="g-pill dark" href="/cotizar">Cotizar mi proyecto${FLECHA}</a>
</section>
</main>
<button class="g-up" type="button" aria-label="Volver arriba">${ARRIBA}</button>`;
  return shell({
    intro: true, path: "/",
    title: "SOMI XL", description: "Plantillas web, imágenes y video con IA, y cotizaciones a la medida. Elige por dónde empezar.",
    css: CSS,
    top: `<form class="g-search" role="search" action="/plantillas"><label class="sr" for="g-q">Busca una plantilla</label>${BUSCAR}`
      + `<input id="g-q" name="q" type="search" placeholder="Busca una plantilla" autocomplete="off"></form>`
      + `<nav class="g-nav" aria-label="Principal"><div class="g-links"><a href="/plantillas">Plantillas</a>`
      + `<details class="g-gen"><summary>Generar${ABAJO}</summary><div class="g-pop">`
      + `<a href="/entrar?para=imagen">${IC.imagen}Imágenes</a><a href="/entrar?para=video">${IC.video}Videos</a></div></details>`
      + `<a href="/cotizar">Cotizar</a><a href="https://somi.city" rel="noopener">Contenido<span class="sr"> (somi.city)</span></a></div>`
      + `<details class="g-menu"><summary aria-label="Menú"><span class="g-ham">${MENU}</span><span class="g-x">${CERRAR}</span></summary>`
      + `<div class="g-sheet"><a href="/plantillas">Plantillas${FLECHA}</a><a href="/entrar?para=imagen">Generar imágenes${FLECHA}</a>`
      + `<a href="/entrar?para=video">Generar videos${FLECHA}</a><a href="/cotizar">Cotizar${FLECHA}</a>`
      + `<a href="https://somi.city" rel="noopener">Contenido<span class="sr"> (somi.city)</span>${FLECHA}</a></div></details>`
      + `<a class="entrar" href="/entrar">Entrar</a></nav>`,
    body, script: SCRIPT,
  });
}
