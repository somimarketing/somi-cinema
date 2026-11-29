// Dark and light. SOMI.md ships both; upstream shipped dark only.
//
// The choice is the visitor's, from the sun and moon button in the top bar, and
// nothing else's: the design system leaves following the system theme up to each
// app, and the Client Portal does not, so neither does the studio. Light is the
// default (the owner's call, 2026-11-28), and the passcode page is always light.
//
// The theme is one attribute on <html>, which web/css/somi-xl.css keys its light
// stage off. Applied before first paint from index.html's module, so the page
// never flashes the wrong stage.

import { el } from "./util.js";

const KEY = "somi-xl-theme";
const DARK = "dark";
const LIGHT = "light";

export function current() {
  const saved = localStorage.getItem(KEY);
  return saved === DARK ? DARK : LIGHT;
}

export function apply(theme = current()) {
  const root = document.documentElement;
  if (theme === LIGHT) root.setAttribute("data-theme", LIGHT);
  else root.removeAttribute("data-theme");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === LIGHT ? "#f7f6f2" : "#1c1c1c");
  return theme;
}

export function set(theme) {
  localStorage.setItem(KEY, theme);
  return apply(theme);
}

export function toggle() {
  return set(current() === LIGHT ? DARK : LIGHT);
}

/** Sun and moon, drawn here: upstream's icon registry has neither. */
function glyph(theme) {
  const svg = el("svg", { svg: true, class: "i i-theme", viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round",
    "stroke-linejoin": "round", "aria-hidden": "true" });
  if (theme === LIGHT) {
    // going to dark: show the moon
    svg.append(el("path", { svg: true, d: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" }));
  } else {
    svg.append(
      el("circle", { svg: true, cx: "12", cy: "12", r: "4" }),
      el("path", { svg: true, d: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" }),
    );
  }
  return svg;
}

/** The button for the top bar. Re-draws itself on click. */
export function themeButton(label = { dark: "Dark", light: "Light" }) {
  const btn = el("button", { class: "icon-btn", type: "button" });
  const draw = () => {
    const theme = current();
    const next = theme === LIGHT ? label.dark : label.light;
    btn.replaceChildren(glyph(theme));
    btn.title = next;
    btn.setAttribute("aria-label", next);
  };
  btn.onclick = () => { toggle(); draw(); };
  draw();
  return btn;
}
