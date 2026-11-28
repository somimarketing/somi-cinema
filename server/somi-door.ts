// The page a client sees before the passcode: the first thing SOMI FX shows anyone.
//
// Upstream's door is a lime form titled "Freefield" that calls the studio a demo. That is
// wrong for paying clients on three counts, so this file builds Somi's: the official lockup,
// the Somi UI Design System's dark stage (Ink page, Midnight field, the white primary action,
// an Ember focus ring), Segoe UI, and Spanish, because the design system makes every
// client-facing word Spanish.
//
// The artwork is read from web/brand at start-up and inlined. It has to be: the guard closes
// every route, /brand included, until the passcode is given, so a door that linked to its own
// logo would show a broken image. Both files are outlined paths with fixed fills, used as they
// are, never recoloured.
//
// guard.ts imports the result and keeps its own logic. ownerDoor() there swaps the sentence,
// the language and the button for a pod or a home GPU, using the three anchors exported here.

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

// The lockup goes in as markup, with its <title> kept so a screen reader says "somi fx".
const lockup = asset("somi-fx-4-combinada-blanco.svg")
  .replace(/^<svg\b/, '<svg class="lockup" role="img" aria-label="SOMI FX"');
const icon = asset("somi-fx-icon.svg");
const favicon = icon ? `data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}` : "";

/** What ownerDoor() looks for and replaces. */
export const DOOR_LANG = '<html lang="es">';
export const DOOR_TEXT = "Este estudio es privado. Escribe el código que te dimos.";
export const DOOR_BUTTON = ">Abrir</button>";

export const SOMI_DOOR_HTML = `<!doctype html>${DOOR_LANG}<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="theme-color" content="#111111">
<title>SOMI FX</title>${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<style>
:root{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#111111;color:#ffffff;
  font:15px/1.5 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased}
form{display:grid;gap:14px;width:min(320px,calc(100vw - 32px))}
.lockup{display:block;height:44px;width:auto;margin:0 0 10px}
h1{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
p{margin:0;color:#a3a3a3}
input,button{font:inherit;padding:10px 12px;border-radius:5px}
input{border:1px solid #383838;background:#1c1c1c;color:inherit}
button{border:0;background:#ffffff;color:#1c1c1c;font-weight:600;cursor:pointer}
button:active{transform:scale(.97)}
:focus-visible{outline:2px solid #f9753a;outline-offset:2px}
@media (prefers-reduced-motion:reduce){button:active{transform:none}}
</style></head>
<body><form method="get" action="/">${lockup}<h1>SOMI FX</h1><p>${DOOR_TEXT}</p>
<input name="key" type="password" autocomplete="current-password" aria-label="Código de acceso" required autofocus><button>Abrir</button></form></body></html>`;
