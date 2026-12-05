// SOMI XL's top-level sections: Inicio, Modelos, Generar, Sitios and Biblioteca (Inicio lives in somi-xl-inicio.js). They replace upstream's navigation (Explore,
// Image, Video, Audio, Apps, Library and the featured apps) as a presentation layer over the same catalogue: nothing
// here changes an app.json, and every app stays reachable at #/app/<id>, at #/apps (the full store) and from Modelos.
//
// Generar groups apps by the result a client asks for, never by model name. A result group lists app ids; an id the
// catalogue does not have (the cloud studio only lists the apps it can run) is simply left out.
//
// The section copy is Spanish, the studio's working language, and does not follow the language picker: the rest of
// the studio still translates as before. App names and summaries come from the catalogue; the one-line taglines use
// the Spanish entry catalog.js already carries.
import { el, icon } from "./util.js";
import { apps, byId, MODELS, usesModel, TAGLINES, iconOf } from "./catalog.js";
import { exampleItem, thumb, hoverPlay } from "./media.js";
import { needTag } from "./models.js";
import { variantFor } from "./mygpu.js";
import { gpuTag, libraryView } from "./views.js";

/** The top bar, in order: [key, hash, icon, label]. */
export const SECTIONS = [
  ["inicio", "#/", "compass", "Inicio"],
  ["modelos", "#/modelos", "layers", "Modelos"],
  ["generar", "#/generar", "spark", "Generar"],
  ["sitios", "#/sitios", "grid", "Sitios"],
  ["biblioteca", "#/biblioteca", "film", "Biblioteca"],
];
/** Shown in the bar after the sections, not a link yet. */
export const SOON = "Herramientas Somi";

/** Generar: what the client wants back, and the apps that make it, best first. */
export const RESULTS = [
  { id: "foto-producto", title: "Foto de producto", icon: "box",
    lead: "Tu producto fotografiado sin estudio: fondo limpio, escena, detalle macro o anuncio.",
    apps: ["product-shot", "packshot", "macro-product", "macro-scene", "ugc-shot", "poster", "giant-product", "billboard", "fridge-ad", "graffiti-ad"] },
  { id: "quitar-fondo", title: "Quitar fondo", icon: "scissors",
    lead: "El sujeto recortado, en foto o en video, listo para ponerlo sobre cualquier fondo.",
    apps: ["remove-bg", "video-remove-bg"] },
  { id: "video-corto", title: "Video corto", icon: "video",
    lead: "Un clip de unos segundos a partir de una foto o de un texto.",
    apps: ["video", "h3-photo", "video-t2v", "h3-video", "cinema-video", "effects", "camera-moves", "transitions", "speak"] },
];

const appsOf = (group) => group.apps.map((id) => byId.get(id)).filter(Boolean);
const taglineEs = (a) => TAGLINES[a.id]?.[1] ?? a.summary;
const count = (n) => (n === 1 ? "1 app" : `${n} apps`);

/** Which section an upstream route belongs to, so the bar marks the right one. */
export function sectionOf(active) {
  if (SECTIONS.some(([key]) => key === active)) return active;
  if (active === "library") return "biblioteca";
  if (active === "vram") return "vram";
  if (active === "explore" || active === "cotizaciones") return null;
  if (active === "inicio") return "inicio";
  return "generar";   // an app's workspace, a studio or the full store: all of it is generating
}

function head(title, sub, ...extra) {
  return el("header", { class: "sx-head" },
    el("h1", { class: "display" }, title),
    sub ? el("p", {}, sub) : null,
    ...extra);
}

function card(a) {
  const item = exampleItem(a);
  const media = item ? thumb(item, { play: "hover" }) : el("div", { class: "media" }, el("span", { class: "placeholder" }, icon(iconOf(a))));
  media.append(el("div", { class: "badges" },
    a.status === "draft" ? el("span", { class: "tag dark" }, "Borrador") : null,
    needTag(a, variantFor(a)),
    gpuTag(a)));
  const node = el("a", { class: "app-card", href: `#/app/${a.id}` }, media,
    el("h3", {}, a.name), el("p", {}, taglineEs(a)),
    el("span", { class: "btn white small" }, icon("play"), "Abrir"));
  hoverPlay(node, media._video);
  return node;
}

// ------------------------------------------------------------------ Generar
export function generarView(only = null) {
  const groups = RESULTS.map((g) => ({ ...g, list: appsOf(g) })).filter((g) => g.list.length);
  const shown = only ? groups.filter((g) => g.id === only) : groups;
  const pills = el("div", { class: "pills", role: "group", "aria-label": "Resultados" },
    el("a", { href: "#/generar", "aria-pressed": String(!only) }, "Todo"),
    ...groups.map((g) => el("a", { href: `#/generar/${g.id}`, "aria-pressed": String(only === g.id) }, g.title)));
  const sections = shown.map((g) => el("section", { class: "sx-result", id: g.id },
    el("div", { class: "sec-head" },
      el("div", {}, el("h2", { class: "display" }, el("span", { class: "sx-ic" }, icon(g.icon)), g.title), el("p", {}, g.lead)),
      el("span", { class: "sx-count" }, count(g.list.length))),
    el("div", { class: "app-row" }, ...g.list.map(card))));
  const node = el("div", { class: "page sx" },
    head("Generar", "Elige el resultado que necesitas. Cada tarjeta abre la app que lo hace.", pills),
    ...(sections.length ? sections : [el("div", { class: "empty" }, "Este estudio no tiene apps para ese resultado.")]),
    el("p", { class: "sx-foot" }, "¿Buscas otra cosa? ",
      el("a", { class: "more", href: "#/apps" }, `Ver las ${apps.length} apps`, icon("chevR"))));
  return { node, active: "generar" };
}

// ------------------------------------------------------------------ Modelos
const FIRST = 12;   // apps a model card lists before "y N más"

export function modelosView() {
  const rows = MODELS.map((m, i) => ({ m, i, users: apps.filter((a) => usesModel(a, m)) }))
    .filter((x) => x.users.length)
    .sort((a, b) => b.users.length - a.users.length || a.i - b.i);
  const cards = rows.map(({ m, users }) => {
    const own = byId.get(m.app);
    const main = users.includes(own) ? own : users[0];
    const ordered = [main, ...users.filter((a) => a !== main)];
    const chip = (a) => el("a", { class: `sx-app${a === main ? " main" : ""}`, href: `#/app/${a.id}` }, a.name);
    const list = el("div", { class: "sx-apps" }, ...ordered.slice(0, FIRST).map(chip));
    if (ordered.length > FIRST) {
      const more = el("button", { class: "sx-app sx-more", type: "button",
        onclick: () => { more.replaceWith(...ordered.slice(FIRST).map(chip)); } }, `y ${ordered.length - FIRST} más`);
      list.append(more);
    }
    return el("article", { class: "sx-model" },
      el("div", { class: "sx-model-top" },
        el("h2", {}, m.name),
        el("span", { class: "sx-count" }, count(users.length))),
      el("p", {}, m.note[1]),
      list);
  });
  const node = el("div", { class: "page sx" },
    head("Modelos", "Los modelos abiertos detrás de las apps, y las apps que usa cada uno. La primera, resaltada, es la app propia del modelo."),
    cards.length ? el("div", { class: "sx-models" }, ...cards) : el("div", { class: "empty" }, "Este estudio todavía no lista modelos."),
    el("p", { class: "sx-foot" }, "Hay apps que no usan ninguno de estos modelos. ",
      el("a", { class: "more", href: "#/apps" }, `Ver las ${apps.length} apps`, icon("chevR"))));
  return { node, active: "modelos" };
}

// ------------------------------------------------------------------ Sitios
export function sitiosView() {
  const node = el("div", { class: "page sx" },
    head("Sitios", null),
    el("div", { class: "sx-placeholder" },
      el("span", { class: "sx-ic" }, icon("grid")),
      el("h2", {}, "Esta sección todavía no existe"),
      el("p", {}, "El lugar está reservado en la barra para cuando se construya. Por ahora no hay nada que abrir aquí."),
      el("a", { class: "btn small", href: "#/generar" }, icon("spark"), "Ir a Generar")));
  return { node, active: "sitios" };
}

// ------------------------------------------------------------------ Biblioteca
export function bibliotecaView() {
  return { ...libraryView(), active: "biblioteca" };
}
