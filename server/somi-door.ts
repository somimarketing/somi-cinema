// The page a client sees before the passcode: the first thing SOMI XL shows anyone. Always light: the studio
// opens light too, and a visitor can switch it to dark from the top bar once inside.
//
// Upstream's door is a lime form titled "Freefield" that calls the studio a demo. This is
// Somi's: one small card on the dark stage, laid out after the passkey sign-in card the owner
// chose as the reference. A tile with the XL mark, a title, one line, one field, one button,
// and a quiet "Hecho por somi" at the foot. The reference's alternative sign-in and its
// security claim are gone: the studio has one way in, the passcode, and a phishing claim
// that belongs to passkeys would not be true of it.
//
// The reference was a React component on shadcn and Tailwind. This app has none of those and
// no build step, and the door is a string the server sends before anyone is let in, so the
// same design is written here in plain HTML and CSS. The icons are Lucide's (ISC), inlined.
//
// Design system values throughout: Canvas page, a white card, the Midnight primary action on light,
// a Chiltepín focus ring, Segoe UI, radii from the portal scale (20 card, 14 tile, 8 controls).
// Every word is Spanish, because the design system makes client-facing text Spanish.
//
// The artwork is read from web/brand at start-up and inlined. It has to be: the guard closes
// every route, /brand included, until the passcode is given, so a door that linked to its own
// logo would show it broken.
//
// guard.ts imports the result and keeps its own logic. ownerDoor() there swaps the heading,
// the sentence, the language and the button for a pod or a home GPU, using the anchors below.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BRAND = join(dirname(fileURLToPath(import.meta.url)), "..", "web", "brand");

function asset(name: string, encoding: "utf8" | "base64" = "utf8"): string {
  try {
    return readFileSync(join(BRAND, name), encoding);
  } catch {
    return "";   // a missing file costs the artwork, never the door
  }
}

// The intro: the horizontal lockup building itself, 3.8 s, about 40 KB, once per browser.
// It is inlined for the same reason as the logos, and handed to the <video> as a Blob URL
// rather than a data: URL, because Safari will not play an MP4 from a data: URL.
// Its light Canvas background is baked into the frames; INTRO_GROUND is that colour as the
// encoder left it, sampled from the frames, so the screen around the video shows no edge.
const intro = asset("xl-horizontal-01-construccion.mp4", "base64");
const INTRO_GROUND = "#f6f4f0";

// The XL mark, Midnight on the light tile. 34px wide, so the icono: the brand puts it on anything under
// 48px. It has no <title> of its own, so role and label name it.
const mark = asset("xl-icono-midnight.svg")
  .replace(/^<svg\b/, '<svg class="mark" role="img" aria-label="SOMI XL"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "");
// The somi wordmark, in its dark ink, for the credit line. Its own <title>somi</title> names it.
const somi = asset("somi-semibold-negro.svg")
  .replace(/^<svg\b/, '<svg class="somi" role="img" aria-label="somi"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "");
const icon = asset("somi-xl-icon.svg");
const favicon = icon ? `data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}` : "";

// Lucide: log-in and eye.
const LOGIN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/></svg>';
const EYE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>';

/** What ownerDoor() looks for and replaces. */
export const DOOR_LANG = '<html lang="es">';
export const DOOR_HEADING = "<h1>Entra con tu código</h1>";
export const DOOR_TEXT = "Este estudio es privado. Escribe el código que te dimos.";
export const DOOR_BUTTON = ">Entrar</button>";

export const SOMI_DOOR_HTML = `<!doctype html>${DOOR_LANG}<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#f7f6f2">
<title>SOMI XL</title>${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:#f7f6f2;color:#1c1c1c;
  font:14px/1.5 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased}
.card{width:min(320px,100%);padding:28px 24px 20px;background:#ffffff;border:1px solid #e3e1db;border-radius:20px;
  box-shadow:0 8px 24px 0 rgb(28 28 28 / .08)}
header{display:grid;justify-items:center;text-align:center}
.tile{display:grid;place-items:center;width:56px;height:56px;margin-bottom:16px;border-radius:14px;
  background:#f7f6f2;box-shadow:inset 0 0 0 1px #e3e1db}
.mark{display:block;width:34px;height:auto}
h1{margin:0;font-size:15px;font-weight:600;letter-spacing:-.01em}
.sub{margin:6px 0 0;max-width:32ch;color:#6b6b6b;font-size:12px;text-wrap:balance}
form{display:grid;gap:16px;margin-top:24px}
.row{display:grid;gap:6px}
label{font-size:12px;font-weight:600}
.field{position:relative}
input{width:100%;height:40px;padding:0 42px 0 12px;font:inherit;font-size:16px;color:inherit;background:#f7f6f2;
  border:1px solid #d9d6ce;border-radius:8px;outline:none}
input::placeholder{color:#a3a3a3}
input:focus-visible{border-color:#6b6b6b}
.eye{position:absolute;right:4px;top:4px;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;
  border-radius:8px;background:transparent;color:#6b6b6b;cursor:pointer}
.eye[aria-pressed="true"]{color:#1c1c1c}
.ic{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:40px;border:0;border-radius:8px;
  background:#1c1c1c;color:#ffffff;font:inherit;font-weight:600;cursor:pointer;
  transition:transform 90ms cubic-bezier(.23,1,.32,1),background 160ms cubic-bezier(.23,1,.32,1)}
.go:hover{background:#333333}
.go:active{transform:scale(.97)}
:focus-visible{outline:2px solid #c8371f;outline-offset:2px}
footer{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:20px;color:#8c8c8c;font-size:11px}
.somi{display:block;height:13px;width:auto;opacity:.7}
.intro{position:fixed;inset:0;z-index:10;display:grid;place-items:center;background:${INTRO_GROUND};cursor:pointer;
  transition:opacity 400ms cubic-bezier(.77,0,.175,1)}
.intro video{display:block;width:min(100%,1100px);height:auto}
.intro.out{opacity:0;pointer-events:none}
.no-intro .intro{display:none}
@media (prefers-reduced-motion:reduce){.go{transition:none}.go:active{transform:none}}
</style>
<script>try{if(localStorage.getItem("somi-xl-intro")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){document.documentElement.classList.add("no-intro")}</script>
</head>
<body>${intro ? `<div class="intro" aria-hidden="true" title="Saltar"><video muted playsinline preload="auto"></video></div>` : ""}<main class="card">
<header><div class="tile">${mark}</div>
${DOOR_HEADING}<p class="sub">${DOOR_TEXT}</p></header>
<form method="get" action="/">
<div class="row"><label for="key">Código de acceso</label>
<div class="field"><input id="key" name="key" type="password" autocomplete="current-password" placeholder="••••••••" required autofocus>
<button class="eye" type="button" aria-pressed="false" aria-label="Mostrar código">${EYE}</button></div></div>
<button class="go" type="submit">${LOGIN}Entrar</button>
</form>
<footer><span>Hecho por</span>${somi}</footer>
</main>
<script>document.querySelector(".eye").addEventListener("click",function(){var i=document.getElementById("key"),s=i.type==="password";i.type=s?"text":"password";this.setAttribute("aria-pressed",String(s));this.setAttribute("aria-label",s?"Ocultar código":"Mostrar código");i.focus();});</script>
${intro ? `<script>
// Plays once per browser, then the card. Skipped for reduced motion, on a click or a key, if the
// video cannot play, and after 6 s whatever happens, so the door can never be held shut by it.
(function(){var d=document.documentElement,o=document.querySelector(".intro"),c=document.querySelector(".card"),k=document.getElementById("key");
if(!o||d.classList.contains("no-intro"))return;
var done=false;function finish(){if(done)return;done=true;try{localStorage.setItem("somi-xl-intro","1")}catch(e){}
o.classList.add("out");c.removeAttribute("inert");setTimeout(function(){o.remove();k.focus()},420)}
c.setAttribute("inert","");
try{var b=atob("${intro}"),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
var v=o.querySelector("video");v.src=URL.createObjectURL(new Blob([u],{type:"video/mp4"}));
// Each browser converts the video's colours a shade differently (Chrome draws the ground one or two
// levels lighter than the encoded pixels), so the screen takes its colour from the decoded frame.
v.addEventListener("loadeddata",function(){try{var x=document.createElement("canvas");x.width=x.height=1;
var g=x.getContext("2d");g.drawImage(v,4,4,1,1,0,0,1,1);var p=g.getImageData(0,0,1,1).data;
o.style.background="rgb("+p[0]+","+p[1]+","+p[2]+")"}catch(e){}});
v.addEventListener("ended",finish);v.addEventListener("error",finish);
var p=v.play();if(p&&p.catch)p.catch(finish)}catch(e){finish()}
o.addEventListener("click",finish);document.addEventListener("keydown",finish,{once:true});setTimeout(finish,6000)})();
</script>` : ""}
</body></html>`;
