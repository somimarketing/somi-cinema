// The page a client sees before the passcode: the first thing SOMI XL shows anyone.
//
// Upstream's door is a lime form titled "Freefield" that calls the studio a demo. This is
// Somi's: a split card on the light stage, the scene on the left and one field on the right,
// laid out after the sign-in card the owner chose as the reference, with the email, social
// login and sign-up taken out, because the studio has one way in and it is the passcode.
//
// Design system values throughout: Canvas page, white card, Midnight primary action, a
// Chiltepin focus ring (the light stage's ring), Segoe UI, the radius scale. Every word is
// Spanish, because the design system makes client-facing text Spanish.
//
// The artwork is read from web/brand at start-up and inlined. It has to be: the guard closes
// every route, /brand included, until the passcode is given, so a door that linked to its
// own picture would show it broken. The scene is a 35 KB WebP for that reason.
//
// guard.ts imports the result and keeps its own logic. ownerDoor() there swaps the heading,
// the sentence, the language and the button for a pod or a home GPU, using the anchors
// exported here.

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

// The XL mark goes in as markup, in Midnight for the light card. It has no <title> of its
// own, so role and label name it.
const mark = asset("xl-main-midnight.svg")
  .replace(/^<svg\b/, '<svg class="mark" role="img" aria-label="SOMI XL"');
const icon = asset("somi-xl-icon.svg");
const favicon = icon ? `data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}` : "";
const scene = asset("door.webp", "base64");

const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

/** What ownerDoor() looks for and replaces. */
export const DOOR_LANG = '<html lang="es">';
export const DOOR_HEADING = "<h1>Hola de nuevo</h1>";
export const DOOR_TEXT = "Este estudio es privado. Escribe el código que te dimos.";
export const DOOR_BUTTON = ">Entrar</button>";

export const SOMI_DOOR_HTML = `<!doctype html>${DOOR_LANG}<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#f7f6f2">
<title>SOMI XL</title>${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#f7f6f2;color:#1c1c1c;
  font:15px/1.5 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased}
.card{display:grid;grid-template-columns:1fr 1fr;width:min(1040px,100%);min-height:620px;padding:14px;
  background:#ffffff;border-radius:28px;box-shadow:0 8px 24px 0 rgb(28 28 28 / .08)}
.art{border-radius:20px;overflow:hidden;background:#1c1c1c;min-height:240px}
.art img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
.side{display:grid;place-items:center;padding:48px 56px}
form{width:min(340px,100%);display:grid;gap:0}
.mark{display:block;height:30px;width:auto;margin:0 auto 56px}
h1{margin:0;text-align:center;font-weight:600;font-size:36px;line-height:1.1;letter-spacing:-.02em}
.sub{margin:10px 0 48px;text-align:center;color:#6b6b6b;font-size:14px}
label{font-size:12px;color:#6b6b6b}
.field{display:flex;align-items:center;gap:8px;border-bottom:1px solid #e3e1db;margin:4px 0 36px}
.field:focus-within{border-bottom-color:#1c1c1c}
input{flex:1;min-width:0;font:inherit;font-size:16px;padding:8px 0 10px;border:0;background:transparent;color:inherit;outline:none}
.eye{flex:none;display:grid;place-items:center;width:34px;height:34px;padding:0;border:0;border-radius:5px;
  background:transparent;color:#6b6b6b;cursor:pointer}
.eye svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6}
.eye[aria-pressed="true"]{color:#1c1c1c}
.go{height:50px;border:0;border-radius:9999px;background:#1c1c1c;color:#ffffff;font:inherit;font-weight:600;
  cursor:pointer;transition:transform 90ms cubic-bezier(.23,1,.32,1)}
.go:active{transform:scale(.97)}
:focus-visible{outline:2px solid #c8371f;outline-offset:2px}
input:focus-visible{outline:none}
@media (max-width:800px){
  body{padding:12px;place-items:start center}
  .card{grid-template-columns:1fr;min-height:0}
  .art{height:260px}
  .side{padding:40px 22px 32px}
  .mark{margin-bottom:36px}
  .sub{margin-bottom:36px}
}
@media (prefers-reduced-motion:reduce){.go{transition:none}.go:active{transform:none}}
</style></head>
<body><main class="card">
<div class="art">${scene ? `<img src="data:image/webp;base64,${scene}" alt="">` : ""}</div>
<div class="side"><form method="get" action="/">${mark}
${DOOR_HEADING}<p class="sub">${DOOR_TEXT}</p>
<label for="key">Código de acceso</label>
<div class="field"><input id="key" name="key" type="password" autocomplete="current-password" required autofocus>
<button class="eye" type="button" aria-pressed="false" aria-label="Mostrar código">${EYE}</button></div>
<button class="go" type="submit">Entrar</button>
</form></div></main>
<script>document.querySelector(".eye").addEventListener("click",function(){var i=document.getElementById("key"),s=i.type==="password";i.type=s?"text":"password";this.setAttribute("aria-pressed",String(s));this.setAttribute("aria-label",s?"Ocultar código":"Mostrar código");i.focus();});</script>
</body></html>`;
