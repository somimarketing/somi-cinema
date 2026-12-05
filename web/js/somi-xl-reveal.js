// A heading that blurs in letter by letter: each letter rises 10px out of a 12px blur, 20ms apart, 600ms each.
// The owner asked for the "BlurReveal" text animation on "¿Qué quieres crear?". That one is a React component on
// motion; the studio has neither and no build step, so this is the same effect in plain DOM and CSS
// (web/css/somi-xl-round.css, .blur-reveal). Screen readers get the sentence once, from a visually hidden copy.
// Under reduced motion the letters simply appear.
import { el } from "./util.js";

/** `tag` with `text`, animated when `animate` is true, plain otherwise. */
export function blurReveal(tag, text, cls = "", animate = true) {
  if (!animate) return el(tag, { class: cls || undefined }, text);
  const node = el(tag, { class: `${cls} blur-reveal`.trim() }, el("span", { class: "sr-only" }, text));
  let i = 0;
  const words = text.split(" ");
  words.forEach((w, wi) => {
    const word = el("span", { class: "br-word", "aria-hidden": "true" });
    for (const ch of w) word.append(el("span", { class: "br-ch", style: { animationDelay: `${i++ * 20}ms` } }, ch));
    node.append(word);
    if (wi < words.length - 1) { node.append(document.createTextNode(" ")); i++; }
  });
  return node;
}
