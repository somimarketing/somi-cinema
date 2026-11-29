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
// The same mark, smaller, beside "Somi Extended Library" in the bar. aria-hidden: the bar is decoration.
const markSmall = asset("xl-icono-midnight.svg")
  .replace(/^<svg\b/, '<svg class="mark" aria-hidden="true"')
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

/* The welcome (29 Nov 2026, after portal.somi.city's "Bienvenido de nuevo."): the lockup and a round home button,
   picture 8 in a tall rounded frame with a soft shadow, a title, one line, and a black pill with a black circle. The
   pill morphs into the original sign-in card: it grows from the button's place and size into the card while the card's
   contents come out of a blur. Escape or a tap outside closes it back into the pill. Reduced motion just shows it. */
body{display:block;padding:0;min-height:100svh}
.top{width:min(300px,100% - 40px);margin:0 auto;display:flex;align-items:center;justify-content:space-between;padding:20px 0 0}
.lock{display:flex;align-items:center;gap:10px;color:#1c1c1c;text-decoration:none}
.lock .mark{width:auto;height:22px}
.words{font-weight:300;font-size:14px;line-height:1;white-space:nowrap}
.home{display:grid;place-items:center;width:44px;height:44px;border-radius:9999px;background:#ffffff;color:#1c1c1c;
  box-shadow:0 1px 2px rgb(28 28 28 / .06),0 6px 18px rgb(28 28 28 / .08)}
.home .ic{width:18px;height:18px}
.hero{width:min(300px,100% - 40px);margin:0 auto;min-height:calc(100svh - 64px);display:grid;align-content:center;
  justify-items:center;gap:0;padding:24px 0 40px;text-align:center}
.frame{margin:0;width:100%;aspect-ratio:4/5;max-height:48svh;border-radius:28px;overflow:hidden;background:#1f2a24;
  box-shadow:0 18px 40px rgb(28 28 28 / .18),0 4px 10px rgb(28 28 28 / .08)}
.frame img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 45%}
.hero h2{margin:28px -40px 0;font-size:28px;font-weight:600;letter-spacing:-.02em;line-height:1.15;text-wrap:balance}
.hero p{margin:10px -24px 0;color:#6b6b6b;font-size:16px;line-height:1.5;text-wrap:balance}
.arrow{display:flex;gap:4px;width:100%;margin-top:36px}
.pill,.circle{height:60px;border:0;border-radius:9999px;background:#111111;color:#ffffff;font:inherit;font-size:17px;
  cursor:pointer;box-shadow:0 10px 24px rgb(17 17 17 / .22);transition:background 200ms cubic-bezier(.23,1,.32,1),color 200ms cubic-bezier(.23,1,.32,1)}
.pill{flex:1}
.circle{flex:none;width:60px;display:grid;place-items:center;overflow:hidden}
.circle .ic{width:20px;height:20px}
.arrow:hover .pill,.arrow:hover .circle,.arrow.go-on .pill,.arrow.go-on .circle{background:#ffffff;color:#1c1c1c}
.arrow.go-on .circle .ic{animation:somi-arrow 300ms cubic-bezier(.77,0,.175,1)}
@keyframes somi-arrow{0%{transform:none}45%{transform:translate(140%,-140%)}46%{transform:translate(-140%,140%)}100%{transform:none}}
.scrim{position:fixed;inset:0;z-index:5;background:rgb(28 28 28 / .18);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;
  transition:opacity 250ms ease-out}
.stage{position:fixed;inset:0;z-index:6;display:grid;place-items:center;padding:20px;pointer-events:none}
.stage .card{pointer-events:auto;transform-origin:0 0;box-shadow:0 24px 60px rgb(28 28 28 / .2)}
.door.open .scrim{opacity:1}
.door:not(.open) .stage,.door:not(.open) .scrim{visibility:hidden}
.door.open .arrow{visibility:hidden}
.x{position:absolute;right:12px;top:12px;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:9999px;
  background:#f7f6f2;color:#6b6b6b;cursor:pointer}
.x .ic{width:16px;height:16px}
.stage .card{position:relative}
.stage .card:focus{outline:none}
@media (prefers-reduced-motion:reduce){.pill,.circle,.scrim{transition:none}.arrow.go-on .circle .ic{animation:none}}

/* From 1024px up the welcome is one line, after portal.somi.city's desktop hero: "Hola, [picture] bienvenido a
   [Somi XL]" with the picture in a tilted frame and the pill as the words. Letters rise out of a blur one by one and
   the frames pop in. The pill is a moving fill in the Somi signature colours (a small WebGL shader, below); without
   WebGL it is a plain Ink pill. Below 1024px the welcome card above stays. */
.wh{display:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (min-width:1024px){
  .hero{display:none}
  .top{position:absolute;inset:0 0 auto;width:auto;padding:32px 40px 0}
  .lock .mark{height:24px}
  .words{font-size:15px}
  .wh{display:flex;min-height:100svh;align-items:center;justify-content:center;padding:112px 40px}
  .wl{display:flex;flex-direction:column;align-items:center;font-size:clamp(72px,7.2vw,112px);font-weight:400;
    line-height:1.05;letter-spacing:-.045em}
  .wr{display:flex;align-items:center;justify-content:center;gap:.26em}
  .wr+.wr{margin-top:.18em}
  .rise{display:inline-flex;white-space:pre}
  .rise span{display:inline-block}
  .wf{position:relative;flex:none;width:1.36em;height:1.12em;overflow:hidden;border-radius:.34em;background:#111111;
    transform:rotate(-.8deg) skewX(3.5deg);box-shadow:6px 9px 16px rgb(17 17 17 / .26),2px 3px 5px rgb(17 17 17 / .2)}
  .wf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 45%}
  .wh .arrow{width:auto;margin:0;gap:.06em;letter-spacing:0}
  .wh .pill{position:relative;flex:none;display:flex;align-items:center;justify-content:center;height:.82em;padding:0 .62em;font-size:1em;line-height:1;overflow:hidden;isolation:isolate;
    box-shadow:0 .12em .4em rgb(var(--glow) / .38),0 .04em .1em rgb(17 17 17 / .2)}
  .wh .pill span{position:relative;z-index:1;font-size:.36em;font-weight:400;line-height:1;letter-spacing:-.01em;color:#ffffff;
    text-shadow:0 1px 6px rgb(17 17 17 / .45)}
  .wh .pill canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;border-radius:inherit}
  .wh .circle{font-size:1em;width:.82em;height:.82em;background:#ffffff;color:#1c1c1c;box-shadow:0 .1em .3em rgb(17 17 17 / .16)}
  .wh .circle .ic{width:.26em;height:.26em}
  .wh .arrow:hover .pill{background:#111111}
  .wh .arrow:hover .pill span{color:#ffffff}
  .wh .arrow:hover .circle{background:#111111;color:#ffffff}
}
@media (min-width:1024px) and (prefers-reduced-motion:no-preference){
  .rise span{animation:w-rise .42s cubic-bezier(.22,1,.36,1) var(--d,0s) backwards}
  .wf{animation:w-frame .62s cubic-bezier(.22,1,.36,1) .34s backwards}
  .wh .arrow{animation:w-action .62s cubic-bezier(.22,1,.36,1) .76s backwards}
}
@keyframes w-rise{from{opacity:0;transform:translateY(.24em);filter:blur(8px)}}
@keyframes w-frame{from{opacity:0;transform:translateY(14px) rotate(-9deg) skewX(3.5deg) scale(.72);filter:blur(8px)}}
@keyframes w-action{from{opacity:0;transform:translateY(14px) rotate(6deg) scale(.72);filter:blur(8px)}}
`;
const NO_INTRO = '<script>try{if(localStorage.getItem("somi-xl-intro")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){document.documentElement.classList.add("no-intro")}</script>';
const INTRO_SCRIPT = intro ? `<script>
// Plays once per browser, then the card. Skipped for reduced motion, on a click or a key, if the
// video cannot play, and after 6 s whatever happens, so the door can never be held shut by it.
(function(){var d=document.documentElement,o=document.querySelector(".intro"),c=document.querySelector(".hero");
if(!o||d.classList.contains("no-intro"))return;
var done=false;function finish(){if(done)return;done=true;try{localStorage.setItem("somi-xl-intro","1")}catch(e){}
o.classList.add("out");c.removeAttribute("inert");setTimeout(function(){o.remove();var k=c.querySelector(".pill");if(k)k.focus({preventScroll:true})},420)}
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

// Lucide: house, arrow-up-right and x.
const HOME = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
const ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
const CLOSE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

/** Words that rise letter by letter, as the portal's welcome does: 28 ms apart, from `delayS`. */
function rise(text: string, delayS: number): string {
  return `<span class="rise" aria-hidden="true">${[...text].map((c, i) =>
    `<span style="--d:${(delayS + i * 0.028).toFixed(3)}s">${c === " " ? "&nbsp;" : c}</span>`).join("")}</span>`;
}

// The pill's moving fill: five colours from dark to light, all from the Somi signature palette (the portal's blue glow
// is not). Sea Glass by default, because it answers the green of the monitor in the frame beside it.
const PILL_FILLS = {
  mar: ["#111111", "#0e2a26", "#2f7f70", "#8ddac7", "#d9eae3"],
  ember: ["#111111", "#481314", "#c8371f", "#f9753a", "#f7b8d9"],
  buganvilia: ["#111111", "#481314", "#b03a6a", "#f77da8", "#f7b8d9"],
} as const;
const PILL_FILL: readonly string[] = PILL_FILLS.mar;
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ");

// The flow shader of portal.somi.city's ShaderFill ("ember" preset), ported to plain WebGL: one canvas inside the
// pill, about 30 lines. It pauses when the tab is hidden, draws one still frame under reduced motion, zooms in a
// little on hover, and leaves the plain Ink pill when WebGL is missing.
const FILL = `<script>(function(){var b=document.querySelector(".wh .pill");if(!b)return;var cv=b.querySelector("canvas"),
gl=cv.getContext("webgl",{antialias:false,premultipliedAlpha:false});if(!gl){cv.remove();return}
var hex=b.dataset.fill.split(","),rgb=function(h){return[1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)/255})};
var V="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",
F="precision mediump float;uniform vec2 r;uniform float t,sc;uniform vec3 c0,c1,c2,c3,c4;"+
"float h(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}"+
"vec3 ramp(float x){float s=clamp(x,0.,1.)*4.;vec3 c=mix(c0,c1,smoothstep(0.,1.,s));c=mix(c,c2,smoothstep(1.,2.,s));c=mix(c,c3,smoothstep(2.,3.,s));return mix(c,c4,smoothstep(3.,4.,s));}"+
"void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y)*sc;"+
"for(int i=1;i<6;i++){float n=float(i);p.x+=.55/n*sin(n*1.7*p.y+t+.3*n);p.y+=.45/n*cos(n*1.3*p.x+t*.8+.5*n);}"+
"float v=.5+.5*sin(p.x*1.1+p.y*.9);vec3 col=ramp(pow(v,1.35));"+
"float g=1.-smoothstep(.2,1.,length((uv-.5)*vec2(1.,1.4)));col*=.75+.25*g;col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.035;"+
"gl_FragColor=vec4(clamp(col,0.,1.),1.);}";
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s}
var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,V));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return}gl.useProgram(pr);
var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
var a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
var u=function(n){return gl.getUniformLocation(pr,n)};["c0","c1","c2","c3","c4"].forEach(function(n,i){gl.uniform3fv(u(n),rgb(hex[i]))});
var still=matchMedia("(prefers-reduced-motion: reduce)").matches,el=0,last=0,zoom=0,hover=false;
b.addEventListener("pointerenter",function(){hover=true});b.addEventListener("pointerleave",function(){hover=false});
function size(){var d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),hh=Math.round(cv.clientHeight*d);
if(cv.width!==w||cv.height!==hh){cv.width=w;cv.height=hh;gl.viewport(0,0,w,hh)}gl.uniform2f(u("r"),w,hh)}
function draw(now){var dt=last?Math.min((now-last)/1000,.1):0;last=now;el+=dt*.4;zoom+=((hover?1:0)-zoom)*Math.min(1,dt*6);
size();gl.uniform1f(u("t"),el+40);gl.uniform1f(u("sc"),2.2*(1-.18*zoom));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
if(!still&&!document.hidden)requestAnimationFrame(draw)}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&!still){last=0;requestAnimationFrame(draw)}});
requestAnimationFrame(draw)})();</script>`;

// The pill grows into the card and the card shrinks back into the pill. Plain Web Animations: no library, and the
// door is a string served before sign-in. Under reduced motion the card simply appears.
const MORPH = `<script>(function(){var d=document.querySelector(".door"),card=document.querySelector(".stage .card"),pill,arrow,hero,
scrim=document.querySelector(".scrim"),pick=function(){var w=matchMedia("(min-width: 1024px)").matches;hero=document.querySelector(w?".wh":".hero");
pill=hero.querySelector(".pill");arrow=hero.querySelector(".arrow")};pick();var still=matchMedia("(prefers-reduced-motion: reduce)").matches,busy=false;
function morph(open){var a=pill.getBoundingClientRect(),c=card.getBoundingClientRect();
var from="translate("+(a.left-c.left)+"px,"+(a.top-c.top)+"px) scale("+(a.width/c.width)+","+(a.height/c.height)+")";
var k=[{transform:from,borderRadius:"9999px",opacity:.6},{transform:"none",borderRadius:"20px",opacity:1}];
var o={duration:420,easing:"cubic-bezier(.32,.72,0,1)"};var kids=[].slice.call(card.children);
var anim=card.animate(open?k:k.slice().reverse(),o);
kids.forEach(function(e){e.animate(open?[{opacity:0,filter:"blur(10px)"},{opacity:1,filter:"blur(0)"}]:[{opacity:1,filter:"blur(0)"},{opacity:0,filter:"blur(10px)"}],
{duration:open?250:160,delay:open?140:0,easing:"ease-out",fill:"both"})});return anim.finished}
function show(){if(busy||d.classList.contains("open"))return;pick();busy=true;arrow.classList.add("go-on");
setTimeout(function(){arrow.classList.remove("go-on");d.classList.add("open");card.removeAttribute("inert");hero.setAttribute("inert","");
(still?Promise.resolve():morph(true)).then(function(){busy=false;card.focus({preventScroll:true})})},still?0:300)}
function hide(){if(busy||!d.classList.contains("open"))return;busy=true;
(still?Promise.resolve():morph(false)).then(function(){d.classList.remove("open");card.setAttribute("inert","");hero.removeAttribute("inert");busy=false;pill.focus({preventScroll:true})})}
[].forEach.call(document.querySelectorAll(".pill,.circle"),function(e){e.addEventListener("click",show)});
scrim.addEventListener("click",hide);document.querySelector(".x").addEventListener("click",hide);
document.addEventListener("keydown",function(e){if(e.key==="Escape")hide()})})();</script>`;

/** The welcome, and in its stage the original card: the tile with the mark, a heading, one line, `body`, the foot.
 *  `open` shows the card from the start, for a page that answers something the visitor did (an error, a sent link). */
function page(heading: string, text: string, body: string, script = "", open = false): string {
  return `<!doctype html>${DOOR_LANG}<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#f7f6f2"><meta name="referrer" content="no-referrer">
<title>SOMI XL</title>${favicon ? `<link rel="icon" type="image/svg+xml" href="${favicon}">` : ""}
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/mwl5cya.css" media="print" onload="this.media='all'">
<style>${STYLE}</style>
${NO_INTRO}
</head>
<body>${intro ? `<div class="intro" aria-hidden="true" title="Saltar"><video muted playsinline preload="auto"></video></div>` : ""}<div class="door${open ? " open" : ""}">
<div class="top"><span class="lock">${markSmall}<span class="words" aria-hidden="true">Somi Extended Library</span></span>
<a class="home" href="https://somi.city" aria-label="Ir a somi.city">${HOME}</a></div>
<main class="hero"${open ? " inert" : ""}>
${art ? `<figure class="frame" aria-hidden="true"><img src="data:image/webp;base64,${art}" alt="" decoding="async"></figure>` : ""}
<h2>Bienvenido a Somi XL.</h2>
<p>Imágenes y video con IA, en un solo estudio.</p>
<div class="arrow"><button class="pill" type="button" aria-haspopup="dialog">Explorar</button><button class="circle" type="button" tabindex="-1" aria-hidden="true">${ARROW}</button></div>
</main>
<main class="wh"${open ? " inert" : ""}>
<h1 class="sr">Hola, bienvenido a Somi XL.</h1>
<div class="wl"><div class="wr">${rise("Hola,", 0.14)}${art ? `<span class="wf" aria-hidden="true"><img src="data:image/webp;base64,${art}" alt=""></span>` : ""}${rise("bienvenido", 0.44)}</div>
<div class="wr">${rise("a", 0.66)}<div class="arrow"><button class="pill" type="button" aria-haspopup="dialog" aria-label="Entrar a Somi XL" data-fill="${PILL_FILL.join(",")}" style="--glow:${hexRgb(PILL_FILL[3])}"><canvas aria-hidden="true"></canvas><span>Somi XL</span></button><button class="circle" type="button" tabindex="-1" aria-hidden="true">${ARROW}</button></div></div></div>
</main>
<div class="scrim"></div>
<div class="stage"><section class="card" role="dialog" aria-modal="true" aria-label="Entrar" tabindex="-1"${open ? "" : " inert"}>
<button class="x" type="button" aria-label="Cerrar">${CLOSE}</button>
<header><div class="tile">${mark}</div>
${heading}<p class="sub">${text}</p></header>
${body}
<footer><span>Hecho por</span>${somi}</footer>
</section></div>
</div>
${MORPH}
${FILL}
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
</form>`, "", true);
  }
  if (state.sent) {
    return page("<h1>Revisa tu correo</h1>", "Te mandamos un enlace para entrar. Vence en una hora.",
      `<div class="sent"><p class="sub">Lo enviamos a <b>${esc(state.sent)}</b>. Ábrelo en este mismo navegador. Si no llega en un minuto, revisa el spam.</p>
<a class="link" href="/entrar">Usar otro correo</a></div>`, "", true);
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
e.hidden=false;var d=document.querySelector(".door");d.classList.add("open");document.querySelector(".stage .card").removeAttribute("inert");document.querySelector(".hero").setAttribute("inert","");
history.replaceState(null,"",location.pathname+location.search)})();</script>`, Boolean(state.error));
}
