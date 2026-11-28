// Everything the studio shows about who it is. One file, so a brand change is one
// diff and upstream's modules stay upstream's.
//
// The lockup is the official artwork: the XL mark, an arch split down the middle
// with the X cut into the left half and the L into the right, as outlined paths,
// never live text. Two files rather than one recoloured file, because the design
// system ships a dark-ink version and a white version and switches between them per
// theme instead of filtering one. web/css/somi-xl.css shows the right one.
//
// "main" is the mark at reading size. "icono" is the same mark with wider cuts, so
// the X and the L stay open when it is drawn a few pixels tall: that one is for the
// favicon, built into somi-xl-icon.svg.

import { el } from "./util.js";

export const BRAND = {
  name: "SOMI XL",
  // The mark at reading size.
  lockup: {
    dark: "brand/xl-main-blanco.svg",
    light: "brand/xl-main-midnight.svg",
  },
  // The icono mark, squared up on Midnight for a favicon or an avatar.
  icon: "brand/somi-xl-icon.svg",
  // The somi wordmark without fx, for anywhere the platform is not the subject.
  wordmark: {
    dark: "brand/somi-semibold-blanco.svg",
    light: "brand/somi-semibold-negro.svg",
  },
};

/** The lockup, both files, the stage decides which shows. */
export function brandLockup(cls = "") {
  return el("span", { class: `somi-xl-lockup ${cls}`.trim() },
    el("img", { class: "on-dark", src: BRAND.lockup.dark, alt: BRAND.name,
                width: "205", height: "110", decoding: "async" }),
    el("img", { class: "on-light", src: BRAND.lockup.light, alt: "",
                "aria-hidden": "true", width: "205", height: "110",
                decoding: "async" }));
}

/** The icono mark, square. */
export function brandIcon(cls = "") {
  return el("img", { class: `somi-xl-icon ${cls}`.trim(), src: BRAND.icon,
                     alt: "", "aria-hidden": "true", decoding: "async" });
}
