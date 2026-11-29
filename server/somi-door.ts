// The page a client sees before they are let in: the first thing SOMI XL shows anyone. Always light: the studio
// opens light too, and a visitor can switch it to dark from the top bar once inside.
//
// Upstream's door is a lime form titled "Freefield" that calls the studio a demo. This is
// Somi's: one small card, laid out after the passkey sign-in card the owner
// chose as the reference. A tile with the XL mark, a title, one line, the way in,
// and a quiet "Hecho por somi" at the foot. The reference's security claim is gone: a
// phishing claim that belongs to passkeys would not be true of this studio.
//
// The card has two contents. authDoor() is the hosted studio with accounts (server/somi-auth.ts):
// "Continuar con Google" as the outlined alternative, as in the reference, and the email field with
// the one filled button. SOMI_DOOR_HTML is the passcode, for a pod or a GPU of your own.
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
// The picture beside the form (29 Nov 2026, the owner's pick): the XL glowing on an old green monitor, about 55 KB.
// Inlined like the rest, because the door is served before anyone may load a file. Decorative: the page says
// everything in words.
const art = asset("xl-entrada-crt.webp", "base64");
const favicon = icon ? `data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}` : "";

// Lucide: log-in and eye.
const LOGIN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/></svg>';
const EYE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>';

/** What ownerDoor() looks for and replaces. */
export const DOOR_LANG = '<html lang="es">';
export const DOOR_HEADING = "<h1>Entra con tu código</h1>";
export const DOOR_TEXT = "Este estudio es privado. Escribe el código que te dimos.";
export const DOOR_BUTTON = ">Entrar</button>";

const STYLE = `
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
.alt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:40px;border:1px solid #d9d6ce;
  border-radius:8px;background:#ffffff;color:#1c1c1c;font:inherit;font-weight:600;text-decoration:none;cursor:pointer;
  transition:transform 90ms cubic-bezier(.23,1,.32,1),background 160ms cubic-bezier(.23,1,.32,1)}
.alt:hover{background:#f7f6f2}
.alt:active{transform:scale(.97)}
.g{width:16px;height:16px}
.ways{margin-top:24px}
.or{display:flex;align-items:center;gap:10px;margin-top:16px;color:#8c8c8c;font-size:11px}
.or::before,.or::after{content:"";flex:1;height:1px;background:#e3e1db}
.or+form{margin-top:16px}
.err{margin:16px 0 0;padding:10px 12px;border-radius:8px;background:#f7f6f2;box-shadow:inset 0 0 0 1px #e3e1db;
  color:#c8371f;font-size:12px;text-align:center}
.sent{display:grid;gap:16px;justify-items:center;margin-top:20px;text-align:center}
.sent b{font-weight:600;color:#1c1c1c;word-break:break-all}
.link{color:#1c1c1c;font-size:12px;font-weight:600;text-underline-offset:3px}
@media (prefers-reduced-motion:reduce){.alt{transition:none}.alt:active{transform:none}}

/* The split door (29 Nov 2026): the lockup and the form on the left, the picture in a large rounded panel on the
   right, after the reference the owner chose. On a phone the picture becomes a banner above the form. Buttons are
   full pills and the field is a single line, as in the studio's rounder look. */
body{display:block;padding:0;place-items:initial}
.door{min-height:100svh;display:grid;grid-template-columns:minmax(360px,1fr) 1.35fr;gap:16px;padding:16px}
.door.solo{grid-template-columns:1fr}
.card{width:auto;padding:20px 24px;background:transparent;border:0;border-radius:0;box-shadow:none;
  display:grid;grid-template-rows:auto 1fr auto}
.brand{display:flex;align-items:center;gap:12px}
.brand .mark{width:auto;height:26px}
.words{font-weight:300;font-size:16.5px;line-height:1;white-space:nowrap}
.inner{align-self:center;justify-self:center;width:min(340px,100%);padding:32px 0}
header{justify-items:start;text-align:left}
h1{font-size:34px;font-weight:300;letter-spacing:-.02em;line-height:1.1}
.sub{margin:10px 0 0;max-width:34ch;font-size:14px;text-wrap:pretty}
form{gap:20px;margin-top:28px}
label{font-weight:400;color:#3d3d3d;font-size:13px}
input{height:44px;padding:0 42px 0 2px;background:transparent;border:0;border-bottom:1px solid #d9d6ce;border-radius:0}
input:focus-visible{border-color:#1c1c1c;outline:none}
.go,.alt{height:46px;border-radius:9999px;font-size:14.5px}
.alt{border-color:#1c1c1c;background:transparent}
.alt:hover{background:#efeee9}
.ways{margin-top:28px}
.err{border-radius:14px;text-align:left}
footer{justify-content:flex-start;margin-top:0;font-size:12px}
.art{position:relative;margin:0;border-radius:28px;overflow:hidden;background:#1f2a24}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%}
@media (max-width:820px){
  .door{grid-template-columns:1fr;padding:10px;gap:0}
  .art{order:-1;height:240px;border-radius:22px}
  .card{padding:22px 14px 16px;grid-template-rows:auto auto;gap:28px;align-content:start}
  .brand{display:none}
  .inner{justify-self:stretch;width:100%;padding:0}
  h1{font-size:28px}
}
`;
const NO_INTRO = '<script>try{if(localStorage.getItem("somi-xl-intro")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){document.documentElement.classList.add("no-intro")}</script>';
const INTRO_SCRIPT = intro ? `<script>
// Plays once per browser, then the card. Skipped for reduced motion, on a click or a key, if the
// video cannot play, and after 6 s whatever happens, so the door can never be held shut by it.
(function(){var d=document.documentElement,o=document.querySelector(".intro"),c=document.querySelector(".card");
if(!o||d.classList.contains("no-intro"))return;
var done=false;function finish(){if(done)return;done=true;try{localStorage.setItem("somi-xl-intro","1")}catch(e){}
o.classList.add("out");c.removeAttribute("inert");setTimeout(function(){o.remove();var k=c.querySelector("input");if(k)k.focus()},420)}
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
</script>` : "";

/** One card on the light stage: the tile with the mark, a heading, one line, then `body`, and the foot. */
function page(heading: string, text: string, body: string, script = ""): string {
  return `<!doctype html>${DOOR_LANG}<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#f7f6f2"><meta name="referrer" content="no-referrer">
<title>SOMI XL</title>${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<style>${STYLE}</style>
${NO_INTRO}
</head>
<body>${intro ? `<div class="intro" aria-hidden="true" title="Saltar"><video muted playsinline preload="auto"></video></div>` : ""}<div class="door${art ? "" : " solo"}"><main class="card">
<div class="brand">${mark}<span class="words" aria-hidden="true">Somi Extended Library</span></div>
<div class="inner"><header>${heading}<p class="sub">${text}</p></header>
${body}</div>
<footer><span>Hecho por</span>${somi}</footer>
</main>${art ? `<figure class="art" aria-hidden="true"><img src="data:image/webp;base64,${art}" alt="" decoding="async"></figure>` : ""}</div>
${script}
${INTRO_SCRIPT}
</body></html>`;
}

/** The passcode door: a pod of your own, your own GPU, or a hosted studio started without accounts. */
export const SOMI_DOOR_HTML = page(DOOR_HEADING, DOOR_TEXT, `<form method="get" action="/">
<div class="row"><label for="key">Código de acceso</label>
<div class="field"><input id="key" name="key" type="password" autocomplete="current-password" placeholder="••••••••" required autofocus>
<button class="eye" type="button" aria-pressed="false" aria-label="Mostrar código">${EYE}</button></div></div>
<button class="go" type="submit">${LOGIN}Entrar</button>
</form>`, `<script>document.querySelector(".eye").addEventListener("click",function(){var i=document.getElementById("key"),s=i.type==="password";i.type=s?"text":"password";this.setAttribute("aria-pressed",String(s));this.setAttribute("aria-label",s?"Ocultar código":"Mostrar código");i.focus();});</script>`);

// Google's "G" in its own colours, because Google's sign-in branding asks for the mark as it is. It is the one
// coloured thing on the card, small, on the button that is not filled.
const GOOGLE = '<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28V6.61H1.28a12 12 0 0 0 0 10.78l4.01-3.11Z"/><path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.53 11.53 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77Z"/></svg>';
// Lucide: mail.
const MAIL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type DoorState = { sent?: string; error?: string; email?: string; confirm?: { token_hash: string; type: string } };

/**
 * The door of the hosted studio with accounts (server/somi-auth.ts): Google, or a magic link by email. The same card,
 * so the first thing a client sees is unchanged; only what is inside it. `sent` says to check the inbox, `error` says
 * what went wrong. Supabase can also send an expired link back with the error in the address's #fragment, which never
 * reaches the server: the small script reads it there.
 */
export function authDoor(state: DoorState = {}): string {
  // The email link lands here first and waits for a tap. Mail apps and link scanners open links to preview them,
  // and a sign-in link works once: verifying on that first look spent it before the person ever saw it.
  if (state.confirm) {
    return page("<h1>Entra a SOMI XL</h1>", "Un paso más: toca el botón para terminar de entrar.",
      `<form method="post" action="/auth/callback">
<input type="hidden" name="token_hash" value="${esc(state.confirm.token_hash)}">
<input type="hidden" name="type" value="${esc(state.confirm.type)}">
<button class="go" type="submit">${LOGIN}Entrar</button>
</form>`);
  }
  if (state.sent) {
    return page("<h1>Revisa tu correo</h1>", "Te mandamos un enlace para entrar. Vence en una hora.",
      `<div class="sent"><p class="sub">Lo enviamos a <b>${esc(state.sent)}</b>. Ábrelo en este mismo navegador. Si no llega en un minuto, revisa el spam.</p>
<a class="link" href="/">Usar otro correo</a></div>`);
  }
  const expired = "El enlace venció o ya se usó. Pide uno nuevo.";
  const failed = "No pudimos completar la entrada. Intenta de nuevo.";
  return page("<h1>Entra a SOMI XL</h1>", "Con tu cuenta de Google, o con un enlace que te mandamos al correo.",
    `<p class="err" role="alert"${state.error ? "" : " hidden"}>${esc(state.error ?? "")}</p>
<div class="ways"><a class="alt" href="/auth/google">${GOOGLE}Continuar con Google</a></div>
<div class="or" role="presentation">o</div>
<form method="post" action="/auth/email">
<div class="row"><label for="email">Correo</label>
<input id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="tu@correo.com" value="${esc(state.email ?? "")}" required></div>
<button class="go" type="submit">${MAIL}Mandarme el enlace</button>
</form>`, `<script>(function(){var h=new URLSearchParams(location.hash.slice(1));if(!h.get("error"))return;
var e=document.querySelector(".err");e.textContent=/expired|otp|invalid/i.test((h.get("error_code")||"")+" "+(h.get("error_description")||""))?${JSON.stringify(expired)}:${JSON.stringify(failed)};
e.hidden=false;history.replaceState(null,"",location.pathname+location.search)})();</script>`);
}
