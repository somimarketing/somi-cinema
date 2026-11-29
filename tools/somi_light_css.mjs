// Builds web/css/somi-xl-light.css: the light stage for every colour upstream's web/app.css writes at the call site.
//
//   node tools/somi_light_css.mjs
//
// Tokens already carry most of the studio into light (web/css/somi-xl.css). What they cannot reach are the ~190
// literal colours in app.css, nearly all near-black surfaces and light-grey text that would stay dark on a Canvas
// page. Rather than edit upstream's file (docs/somi/upstream.md: new files over modified ones), this writes one
// override per declaration, scoped to [data-theme="light"], so the dark stage cannot change by construction.
//
// Each literal is mapped by what it is: a surface by how deep it sits, a line by how strong it is, text by how
// quiet it is. Overlays that sit on artwork (captions, scrims, buttons over a video) keep their dark values: they
// read against the picture, not the page. Re-run after an upstream merge; review the result on screen.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseRules, COLOR } from "./somi_css_rules.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const appCss = readFileSync(join(ROOT, "web", "app.css"), "utf8");
const somiCss = readFileSync(join(ROOT, "web", "css", "somi-xl.css"), "utf8");

// Overlays on artwork, coloured tags with their own dark text, and the lime spots somi-xl.css already neutralised.
const KEEP = [
  /^\.tag\.dark$/, /^\.media \.typeicon$/, /^\.hero-card/, /^\.hero-nav/, /^\.m-item \.cap$/, /^\.rcard \.ov/,
  /^\.mini(:hover)?$/, /^\.att \.(x|lbl)$/, /^\.model-card(::after| \.txt p| \.change(:hover)?)$/, /^\.drop \.fname$/,
  /^\.cmpx \.wipe \.tag[lr]$/, /^\.pt-cursor$/, /^\.modal$/, /^\.modal \.round(:hover)?$/, /^\.tag\.need-/,
  /^\.tag\.(violet|pink|lite|warn|bad)$/, /flag\[aria-pressed="true"\]$/, /^\.feed-empty::before$/,
  /^input\[type="range"\]::-(webkit-slider-thumb|moz-range-thumb)$/, /^\.switch i::after$/,
];

// Declarations that need a decision, not a mapping.
const EXACT = {
  ".btn.white|background": "var(--ink)",
  ".btn.white|color": "var(--bg)",
  ".btn.white:hover|background": "#333333",
  ".seg button[aria-pressed=\"true\"]|background": "var(--panel)",
  ".tabs button[aria-selected=\"true\"]|background": "var(--panel-3)",
  ".pop .opt .pick|color": "var(--accent-ink)",
  ".switch input:checked + i::after|background": "var(--accent-ink)",
  ".rcard.failed|background": "#fdf1ef",
  ".rcard.failed pre|color": "#8a2a1a",
  ".mcallout.bad|color": "#8a2a1a",
  ".mstrip.warn|background": "rgb(255 243 214 / .96)",
  ".mstrip.bad|background": "rgb(253 230 226 / .96)",
  ".mshade|background": "rgb(28 28 28 / .32)",
  ".painter|background": "rgb(28 28 28 / .45)",
  ".feed-empty .glass|background": "var(--panel)",
  ".feed-empty .glass|border": "1px solid var(--line)",
  ".feed-empty .glass|box-shadow": "var(--shadow-float)",
  ".rcard.pending .shimmer|background": "linear-gradient(110deg, transparent 30%, rgb(255 255 255 / .7) 50%, transparent 70%) var(--panel-3)",
  "img.alpha|background": "repeating-conic-gradient(#e8e6e0 0% 25%, #f7f6f2 0% 50%) 50% / 16px 16px",
  ".alpha img|background": "repeating-conic-gradient(#e8e6e0 0% 25%, #f7f6f2 0% 50%) 50% / 16px 16px",
  ".count button:hover:not(:disabled)|color": "var(--ink)",
};

const gray = (hex) => {
  let h = hex.slice(1);
  if (h.length <= 4) h = [...h.slice(0, 3)].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return { r, g, b, l: (r + g + b) / 3 };
};

/** One literal → its light value, given where it is used. */
function relight(lit, prop, sel) {
  const hover = /:hover|:focus-visible|\[aria-(pressed|selected)="true"\]/.test(sel);
  const isText = prop === "color" || prop === "fill";
  const isLine = /border|outline/.test(prop) || (prop === "box-shadow" && /inset 0 0 0 1px/.test(lit));
  if (lit.startsWith("rgb")) {
    const [r, g, b, a = "1"] = lit.replace(/rgba?\(|\)/g, "").split(",").map((s) => s.trim());
    const alpha = Number(a);
    if (r === g && g === b && Number(r) === 0) {   // a shadow or scrim
      return alpha === 0 ? lit : `rgb(28 28 28 / ${+(alpha * 0.25).toFixed(3)})`;
    }
    if (Number(r) === 255 && Number(g) === 255 && Number(b) === 255) {   // a white sheen on dark
      return prop === "box-shadow" ? "rgb(255 255 255 / 0)" : `rgb(28 28 28 / ${+(alpha * 0.8).toFixed(3)})`;
    }
    if (Number(r) === 232 && Number(g) === 255) return `rgb(28 28 28 / ${alpha})`;   // a lime glow
    if (Math.max(r, g, b) <= 48) return `rgb(255 255 255 / ${alpha})`;             // a dark glass surface
    return lit;                                                                    // status tints read on light
  }
  const { l } = gray(lit);
  if (lit.toLowerCase() === "#fff") return isText ? "var(--ink)" : "#ffffff";
  if (isText) {
    if (l >= 205) return "var(--ink)";
    if (l >= 160) return "#3d3d3d";
    if (l >= 125) return "var(--dim)";
    if (l >= 100) return "var(--faint)";
    if (l < 60) return lit;                       // dark text on a coloured tag
    return "var(--line-2)";                       // a placeholder glyph
  }
  if (isLine) return l >= 48 ? "var(--line-2)" : "var(--line)";
  if (l >= 80) return "var(--faint)";             // a dot, a dashed tick
  if (l >= 48) return "var(--line-2)";            // a track, an idle switch
  if (hover) return l >= 32 ? "#e3e1db" : "var(--panel-3)";
  if (l <= 16) return "var(--bg-2)";              // a well: inputs, stages, insets
  if (l <= 31) return "var(--panel)";             // a surface: cards, fields, popovers, toasts
  return "var(--panel-3)";                        // a chip, a count, a raised control
}

// what somi-xl.css already restyles, which a generated rule must not out-rank
const owned = new Set();
for (const r of parseRules(somiCss)) {
  for (const s of r.selector.split(",").map((x) => x.trim())) for (const [p] of r.decls) owned.add(`${s}|${p}`);
}

const prefix = (s) => (s === "html" ? 'html[data-theme="light"]' : `[data-theme="light"] ${s}`);
const blocks = [];
for (const r of parseRules(appCss)) {
  if (r.selector === ":root" || r.at.some((a) => a.startsWith("@keyframes"))) continue;
  for (const sel of r.selector.split(",").map((x) => x.trim())) {
    if (KEEP.some((k) => k.test(sel))) continue;
    const decls = [];
    for (const [prop, value] of r.decls) {
      if (!value.match(COLOR) || owned.has(`${sel}|${prop}`)) continue;
      const exact = EXACT[`${sel}|${prop}`];
      decls.push(`${prop}: ${exact ?? value.replace(COLOR, (lit) => relight(lit, prop, sel))}`);
    }
    if (!decls.length) continue;
    const rule = `${prefix(sel)} { ${decls.join("; ")}; }`;
    blocks.push(r.at.length ? `${r.at.join(" { ")} { ${rule} }${" }".repeat(r.at.length - 1)}` : rule);
  }
}

const head = `/* SOMI XL light stage, generated by tools/somi_light_css.mjs from web/app.css. Do not edit by hand:
   change the mapping in the tool and run it again. Loaded after somi-xl.css; every rule is scoped to
   [data-theme="light"], so the dark stage is untouched. */\n\n`;
writeFileSync(join(ROOT, "web", "css", "somi-xl-light.css"), head + blocks.join("\n") + "\n");
console.log(`${blocks.length} rules written to web/css/somi-xl-light.css`);
