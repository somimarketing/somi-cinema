// Everything the studio shows about who it is. One file, so a brand change is one
// diff and upstream's modules stay upstream's.
//
// The lockup is the official artwork: Somito and the lowercase fx, as outlined
// paths, never live text. Two files rather than one recoloured file, because the
// design system ships a dark-ink version and a white version and switches between
// them per theme instead of filtering one. web/css/somi-fx.css shows the right one.

import { el } from "./util.js";

export const BRAND = {
  name: "SOMI FX",
  // The whole lockup, Somito plus the wordmark.
  lockup: {
    dark: "brand/somi-fx-4-combinada-blanco.svg",
    light: "brand/somi-fx-4-combinada-negro.svg",
  },
  // Somito alone, squared up for a favicon or an avatar.
  icon: "brand/somi-fx-icon.svg",
  // The somi wordmark without fx, for anywhere the platform is not the subject.
  wordmark: {
    dark: "brand/somi-semibold-blanco.svg",
    light: "brand/somi-semibold-negro.svg",
  },
};

/** The lockup, both files, the stage decides which shows. */
export function brandLockup(cls = "") {
  return el("span", { class: `somi-fx-lockup ${cls}`.trim() },
    el("img", { class: "on-dark", src: BRAND.lockup.dark, alt: BRAND.name,
                width: "1121", height: "595", decoding: "async" }),
    el("img", { class: "on-light", src: BRAND.lockup.light, alt: "",
                "aria-hidden": "true", width: "1121", height: "595",
                decoding: "async" }));
}

/** Somito alone, square. */
export function brandIcon(cls = "") {
  return el("img", { class: `somi-fx-icon ${cls}`.trim(), src: BRAND.icon,
                     alt: "", "aria-hidden": "true", decoding: "async" });
}
