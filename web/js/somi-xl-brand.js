// Everything the studio shows about who it is. One file, so a brand change is one
// diff and upstream's modules stay upstream's.
//
// The lockup is the official artwork: the XL mark, an arch split down the middle
// with the X cut into the left half and the L into the right, as outlined paths,
// never live text. Two files rather than one recoloured file, because the design
// system ships a dark-ink version and a white version and switches between them per
// theme instead of filtering one. web/css/somi-xl.css shows the right one.
//
// "main" is the mark at 48px and up. "icono" is the same mark with wider cuts, so the
// X and the L stay open when it is drawn a few pixels tall: the brand rule puts it on
// anything under 48px, which is the top bar (26px) and the favicon (somi-xl-icon.svg).

import { el } from "./util.js";

export const BRAND = {
  name: "SOMI XL",
  longName: "Somi Extended Library",
  // The mark in the top bar, 26px tall: the icono, per the under-48px rule.
  lockup: {
    dark: "brand/xl-icono-blanco.svg",
    light: "brand/xl-icono-midnight.svg",
  },
  // The icono mark, squared up on Midnight for a favicon or an avatar.
  icon: "brand/somi-xl-icon.svg",
  // The somi wordmark without fx, for anywhere the platform is not the subject.
  wordmark: {
    dark: "brand/somi-semibold-blanco.svg",
    light: "brand/somi-semibold-negro.svg",
  },
};

/** The horizontal lockup: the mark, then "Somi Extended Library" in Segoe UI
 *  Semilight on one line, as the brand defines it. The mark is the SVG file,
 *  never redrawn; the words are live type because the official lockup ships as
 *  a Midnight PNG only and the dark stage needs it white. Proportions follow
 *  xl-horizontal-midnight.png. On narrow screens only the mark shows. */
export function brandLockup(cls = "") {
  return el("span", { class: `somi-xl-lockup ${cls}`.trim() },
    el("img", { class: "on-dark", src: BRAND.lockup.dark, alt: BRAND.name,
                width: "205", height: "110", decoding: "async" }),
    el("img", { class: "on-light", src: BRAND.lockup.light, alt: "",
                "aria-hidden": "true", width: "205", height: "110",
                decoding: "async" }),
    el("span", { class: "somi-xl-words", "aria-hidden": "true" }, BRAND.longName));
}

/** The icono mark, square. */
export function brandIcon(cls = "") {
  return el("img", { class: `somi-xl-icon ${cls}`.trim(), src: BRAND.icon,
                     alt: "", "aria-hidden": "true", decoding: "async" });
}
