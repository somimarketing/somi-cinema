// The SOMI XL intro: the horizontal lockup building itself, 3.8 s, about 40 KB. Shared by the sign-in door
// (somi-door.ts) and the public home (somi-puerta.ts).
//
// On the home it plays every time the page opens or reloads (INTRO_HEAD_SIEMPRE), by the owner's wish. On the door it
// plays once per visit: the flag lives in sessionStorage ("somi-xl-intro"), so it plays again on each new visit to
// xl.somi.city (a new tab or a new browser session) but not when moving between the home, /entrar and back in the
// same tab. Skipped under reduced motion, on a click or a key, if the video cannot play, and after 6 s
// whatever happens, so no page can be held shut by it.
//
// The video is inlined and handed to the <video> as a Blob URL rather than a data: URL, because Safari will not play
// an MP4 from a data: URL. Its light Canvas background is baked into the frames; INTRO_GROUND is that colour as the
// encoder left it, so the screen around the video shows no edge, and the script then takes the exact colour from
// the decoded frame (each browser converts it a shade differently: Chrome draws it a level or two lighter).

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const VIDEO = (() => {
  try {
    return readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "web", "brand", "xl-horizontal-01-construccion.mp4"), "base64");
  } catch {
    return "";   // a missing file costs the intro, never the page
  }
})();
const INTRO_GROUND = "#f6f4f0";
const KEY = "somi-xl-intro";

/** The overlay's CSS, for inside the page's <style>. */
export const INTRO_CSS = VIDEO ? `
.intro{position:fixed;inset:0;z-index:100;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;overflow:hidden;background:${INTRO_GROUND};cursor:pointer;
  transition:opacity 400ms cubic-bezier(.77,0,.175,1)}
.intro video{display:block;width:min(100%,1100px);height:auto}
.intro.out{opacity:0;pointer-events:none}
.no-intro .intro{display:none}
` : "";

/** For <head>, after the styles: decides before the first paint whether the overlay shows at all. Without JavaScript
 *  it never shows. */
export const INTRO_HEAD = VIDEO
  ? `<script>try{if(sessionStorage.getItem("${KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){document.documentElement.classList.add("no-intro")}</script><noscript><style>.intro{display:none}</style></noscript>`
  : "";

/** The same for the home: every time it opens, whatever this visit has already seen; still never under reduced motion. */
export const INTRO_HEAD_SIEMPRE = VIDEO
  ? `<script>try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){document.documentElement.classList.add("no-intro")}</script><noscript><style>.intro{display:none}</style></noscript>`
  : "";

/** The overlay itself, first thing in <body>. */
export const INTRO_MARKUP = VIDEO
  ? `<div class="intro" aria-hidden="true" title="Saltar"><video muted playsinline preload="auto"></video></div>`
  : "";

/** The script, at the end of <body>. `hold` selects what stays inert while the intro plays (every match);
 *  `focus`, if given, is where keyboard focus goes once it has gone. */
export function introScript(hold: string, focus = ""): string {
  if (!VIDEO) return "";
  return `<script>
(function(){var d=document.documentElement,o=document.querySelector(".intro"),h=[].slice.call(document.querySelectorAll(${JSON.stringify(hold)}));
if(!o)return;if(d.classList.contains("no-intro")){o.remove();return}
var done=false;function finish(){if(done)return;done=true;try{sessionStorage.setItem("${KEY}","1")}catch(e){}
o.classList.add("out");h.forEach(function(e){e.removeAttribute("inert")});
setTimeout(function(){o.remove();var k=${focus ? `document.querySelector(${JSON.stringify(focus)})` : "null"};if(k)k.focus({preventScroll:true})},420)}
h.forEach(function(e){e.setAttribute("inert","")});
try{var b=atob("${VIDEO}"),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
var v=o.querySelector("video");v.src=URL.createObjectURL(new Blob([u],{type:"video/mp4"}));
v.addEventListener("loadeddata",function(){try{var x=document.createElement("canvas");x.width=x.height=1;
var g=x.getContext("2d");g.drawImage(v,4,4,1,1,0,0,1,1);var p=g.getImageData(0,0,1,1).data;
o.style.background="rgb("+p[0]+","+p[1]+","+p[2]+")"}catch(e){}});
v.addEventListener("ended",finish);v.addEventListener("error",finish);
var p=v.play();if(p&&p.catch)p.catch(finish)}catch(e){finish()}
o.addEventListener("click",finish);document.addEventListener("keydown",finish,{once:true});setTimeout(finish,6000)})();
</script>`;
}
