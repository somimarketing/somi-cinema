// The page a client sees before the passcode: the first thing SOMI XL shows anyone.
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
// Design system values throughout: Ink page, Midnight card, the white primary action on dark,
// an Ember focus ring, Segoe UI, radii from the portal scale (20 card, 14 tile, 8 controls).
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

function asset(name: string): string {
  try {
    return readFileSync(join(BRAND, name), "utf8");
  } catch {
    return "";   // a missing file costs the artwork, never the door
  }
}

// The XL mark, white for the dark tile. It has no <title> of its own, so role and label name it.
const mark = asset("xl-main-blanco.svg")
  .replace(/^<svg\b/, '<svg class="mark" role="img" aria-label="SOMI XL"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "");
// The somi wordmark, white, for the credit line. Its own <title>somi</title> names it.
const somi = asset("somi-semibold-blanco.svg")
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
<meta name="color-scheme" content="dark"><meta name="theme-color" content="#111111">
<title>SOMI XL</title>${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:#111111;color:#ffffff;
  font:14px/1.5 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased}
.card{width:min(320px,100%);padding:28px 24px 20px;background:#1c1c1c;border:1px solid #2c2c2c;border-radius:20px;
  box-shadow:0 8px 24px 0 rgb(0 0 0 / .5)}
header{display:grid;justify-items:center;text-align:center}
.tile{display:grid;place-items:center;width:56px;height:56px;margin-bottom:16px;border-radius:14px;
  background:linear-gradient(135deg,rgb(255 255 255 / .14),rgb(255 255 255 / .04));box-shadow:inset 0 0 0 1px rgb(255 255 255 / .10)}
.mark{display:block;width:34px;height:auto}
h1{margin:0;font-size:15px;font-weight:600;letter-spacing:-.01em}
.sub{margin:6px 0 0;max-width:32ch;color:#a3a3a3;font-size:12px;text-wrap:balance}
form{display:grid;gap:16px;margin-top:24px}
.row{display:grid;gap:6px}
label{font-size:12px;font-weight:600}
.field{position:relative}
input{width:100%;height:40px;padding:0 42px 0 12px;font:inherit;font-size:16px;color:inherit;background:#111111;
  border:1px solid #383838;border-radius:8px;outline:none}
input::placeholder{color:#6b6b6b}
input:focus-visible{border-color:#a3a3a3}
.eye{position:absolute;right:4px;top:4px;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;
  border-radius:8px;background:transparent;color:#a3a3a3;cursor:pointer}
.eye[aria-pressed="true"]{color:#ffffff}
.ic{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:40px;border:0;border-radius:8px;
  background:#ffffff;color:#1c1c1c;font:inherit;font-weight:600;cursor:pointer;
  transition:transform 90ms cubic-bezier(.23,1,.32,1),background 160ms cubic-bezier(.23,1,.32,1)}
.go:hover{background:#e3e1db}
.go:active{transform:scale(.97)}
:focus-visible{outline:2px solid #f9753a;outline-offset:2px}
footer{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:20px;color:#6b6b6b;font-size:11px}
.somi{display:block;height:13px;width:auto;opacity:.7}
@media (prefers-reduced-motion:reduce){.go{transition:none}.go:active{transform:none}}
</style></head>
<body><main class="card">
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
</body></html>`;
