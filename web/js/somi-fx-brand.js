// Everything the studio shows about who it is. One file, so a brand change is one
// diff and upstream's modules stay upstream's.
//
// The lockup is the official Somi symbol plus the lowercase fx wordmark. The
// symbol is artwork and is not invented here: until that file lands, the wordmark
// stands alone, which is a real Somi lockup and not a placeholder shape. Drop the
// asset in, set SYMBOL below, and the slot lights up everywhere at once.

import { el } from "./util.js";

export const BRAND = {
  name: "SOMI FX",
  // what the wordmark reads, lowercase, in two weights
  word: "somi",
  wordAccent: "fx",
  // The official symbol, as a data URI or a path under web/. null means the
  // wordmark shows on its own.
  symbol: null,
};

/** The symbol slot. Renders nothing while BRAND.symbol is null. */
export function brandMark() {
  const span = el("span", { class: "mark somi-fx-mark", "aria-hidden": "true" });
  if (!BRAND.symbol) {
    span.dataset.empty = "";
    return span;
  }
  span.append(el("img", { src: BRAND.symbol, alt: "", class: "somi-fx-symbol" }));
  return span;
}

/** somi fx, lowercase, Light then Semibold. */
export function brandWordmark() {
  return el("span", { class: "word somi-fx-word" },
    BRAND.word,
    el("span", { class: "somi-fx-fx" }, BRAND.wordAccent));
}
