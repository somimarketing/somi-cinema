// Inicio (#/): "¿Qué quieres crear?". One composer that runs an existing app (Create Image for an image, H3 Video for
// a video), the workspace pills that filter everything under it, and four rows: the workspace's tools, its site
// templates (only real ones, hidden while there are none), suggested models and the latest runs.
//
// Nothing here is a mock: tools come from the catalogue (the cloud lists only what it can run), models only when
// their own app is in that catalogue, and Recientes from /api/history. Credits and the cost of a run need accounts,
// which do not exist yet, so neither is shown. Copy is Spanish whatever the language picker says.
import { el, icon, popover, closePopover, toast } from "./util.js";
import { byId, MODELS, modelOf, iconOf } from "./catalog.js";
import { exampleItem, entryItem, thumb, hoverPlay } from "./media.js";
import { feed, hooks } from "./feed.js";
import { recreate } from "./workspace.js";
import { ESPACIOS, NOMBRES, PLANTILLAS, currentEspacio, setEspacio, onEspacio } from "./somi-xl-espacios.js";
import { blurReveal } from "./somi-xl-reveal.js";

/** The app the composer runs for each mode. */
export const COMPOSER_APPS = { imagen: "create-image", video: "h3-video" };
const MODOS = [["imagen", "Imagen"], ["video", "Video"]];
const KIND = { image: "Imagen", video: "Video", audio: "Audio" };

// the composer outlives a redraw (a new workspace, a language change), not a reload
const draft = { prompt: "", modo: null, formato: null, espacio: null };
let revealed = false;   // the heading's blur-in plays once per page load

const nombre = (a) => NOMBRES[a.id] ?? a.name;
const kindOf = (a) => KIND[a.outputs?.[0]?.type] ?? KIND[a.section] ?? "Imagen";
const shortModel = (name) => name.replace(" Image Klein", " Klein");
const aspectInput = (app) => app?.inputs.find((i) => i.id === "aspect" && i.options?.length) ?? null;
const aspectLabel = (v) => String(v).split(" ")[0];

/** "hace 5 min", in Spanish whatever the picker says. */
function hace(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (!(s >= 0)) return "";
  if (s < 60) return "justo ahora";
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "ayer" : `hace ${d} días`;
}

function rowHead(title, href, label) {
  return el("div", { class: "in-head" }, el("h2", {}, title), href ? el("a", { class: "more", href }, label, icon("chevR")) : null);
}

// ------------------------------------------------------------------ composer
function composer(esp, redraw) {
  if (draft.espacio !== esp.id) {   // a new workspace brings its own starting mode and format
    draft.espacio = esp.id;
    draft.modo = byId.has(COMPOSER_APPS[esp.modo]) ? esp.modo : MODOS.map(([m]) => m).find((m) => byId.has(COMPOSER_APPS[m])) ?? null;
    draft.formato = null;
  }
  const app = byId.get(COMPOSER_APPS[draft.modo]);
  if (!app) return el("div", { class: "in-card" }, el("p", { class: "in-none" }, "Este estudio no tiene una app para generar desde un texto."));

  const aspect = aspectInput(app);
  const opts = aspect?.options.map((o) => o.value) ?? [];
  if (!opts.includes(draft.formato)) draft.formato = opts.find((v) => aspectLabel(v) === esp.formato) ?? aspect?.default ?? null;

  const text = el("textarea", { rows: "3", placeholder: esp.prompt, "aria-label": "Describe lo que quieres crear" });
  text.value = draft.prompt;
  text.addEventListener("input", () => { draft.prompt = text.value; });

  const modes = MODOS.filter(([m]) => byId.has(COMPOSER_APPS[m])).map(([m, label]) => el("button", {
    class: "in-chip", type: "button", "aria-pressed": String(draft.modo === m),
    onclick: () => { if (draft.modo !== m) { draft.modo = m; draft.formato = null; redraw(); } } }, label));

  const model = modelOf(app);
  const formatBtn = aspect ? el("button", { class: "in-chip quiet", type: "button", "aria-haspopup": "dialog" }, `Formato ${aspectLabel(draft.formato)}`, icon("chevD")) : null;
  if (formatBtn) formatBtn.onclick = () => popover(formatBtn, el("div", {}, ...opts.map((v) => el("button", {
    class: "opt", type: "button", "aria-selected": String(v === draft.formato),
    onclick: () => { draft.formato = v; closePopover(); redraw(); } }, aspectLabel(v), el("span", { class: "chk" }, icon("check"))))));

  const go = el("button", { class: "in-go", type: "button" }, "Generar");
  const run = () => {
    const prompt = text.value.trim();
    if (!prompt) { toast("Escribe primero qué quieres crear."); text.focus(); return; }
    const values = { prompt };
    if (aspect && draft.formato != null) values.aspect = draft.formato;
    draft.prompt = "";
    recreate({ app: app.id, values, inputs: [], seed: null, preset: "" }, { run: true });
  };
  go.onclick = run;
  text.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });

  return el("div", { class: "in-card", id: "in-composer" },
    text,
    el("div", { class: "in-tools" },
      ...modes,
      el("span", { class: "in-sep", "aria-hidden": "true" }),
      model ? el("span", { class: "in-chip static" }, `Modelo: ${shortModel(model.name)}`) : null,
      formatBtn,
      go));
}

function pills(esp) {
  return el("div", { class: "in-pills", role: "group", "aria-label": "Filtrar por espacio" },
    el("span", { class: "in-para" }, "Para"),
    ...ESPACIOS.map((e) => el("button", { type: "button", "aria-pressed": String(e.id === esp.id), onclick: () => setEspacio(e.id) }, e.nombre)));
}

// ------------------------------------------------------------------ rows
function toolCard(a) {
  const item = exampleItem(a);
  const media = item ? thumb(item, { play: "hover" }) : el("div", { class: "media" }, el("span", { class: "placeholder" }, icon(iconOf(a))));
  const node = el("a", { class: "in-tool", href: `#/app/${a.id}` }, media, el("b", {}, nombre(a)), el("small", {}, kindOf(a)));
  hoverPlay(node, media._video);
  return node;
}

function toolsRow(esp) {
  const list = esp.apps.map((id) => byId.get(id)).filter(Boolean).slice(0, 6);
  if (!list.length) return null;
  const title = esp.id === "todos" ? "Herramientas" : `Herramientas para ${esp.nombre}`;
  return el("section", { class: "in-row" }, rowHead(title, "#/generar", "Ver todas en Generar"), el("div", { class: "in-grid" }, ...list.map(toolCard)));
}

function sitesRow(esp) {
  const list = PLANTILLAS.filter((p) => esp.id === "todos" || p.espacios.includes(esp.id)).slice(0, 3);
  if (!list.length) return null;   // only real templates; none yet, so no row
  const title = esp.id === "todos" ? "Plantillas de sitio" : `Plantillas de sitio para ${esp.nombre}`;
  return el("section", { class: "in-row" }, rowHead(title, "#/sitios", "Ver en Sitios"),
    el("div", { class: "in-sites" }, ...list.map((p) => el("a", { class: "in-site", href: "#/sitios" },
      p.imagen ? el("img", { src: p.imagen, alt: "", loading: "lazy" }) : el("span", { class: "in-site-blank" }), el("b", {}, p.nombre)))));
}

function modelsRow(esp, useMode) {
  const list = esp.modelos.map((n) => MODELS.find((m) => m.name === n)).filter((m) => m && byId.has(m.app));
  if (!list.length) return null;
  return el("section", { class: "in-row in-models" }, rowHead("Modelos sugeridos", "#/modelos", "Ver en Modelos"),
    el("ul", {}, ...list.map((m) => {
      const mode = Object.keys(COMPOSER_APPS).find((k) => COMPOSER_APPS[k] === m.app);
      const own = byId.get(m.app);
      const ex = exampleItem(own);
      const use = mode
        ? el("button", { class: "btn small", type: "button", onclick: () => useMode(mode) }, "Usar")
        : el("a", { class: "btn small", href: `#/app/${m.app}` }, "Usar");
      return el("li", {},
        ex ? thumb(ex, { play: "hover", cls: "in-mthumb" }) : el("span", { class: "in-mthumb glyph" }, icon("layers")),
        el("span", { class: "in-mtxt" }, el("b", {}, shortModel(m.name)), el("small", {}, m.note[1])),
        use);
    })));
}

function recentRow() {
  const grid = el("div", { class: "in-recent" });
  const draw = () => {
    const done = feed.list().filter((e) => e.status === "succeeded" && e.outputs?.length && byId.has(e.app)).slice(0, 6);
    if (!done.length) { grid.replaceChildren(el("p", { class: "in-none" }, "Todavía no hay resultados. Lo que generes aparece aquí.")); return; }
    const items = done.map(entryItem);
    grid.replaceChildren(...done.map((e, i) => {
      const a = byId.get(e.app);
      return el("button", { class: "in-tool", type: "button", onclick: () => hooks.open?.(items, items[i].key) },
        thumb(items[i], { play: "hover" }), el("b", {}, nombre(a)), el("small", {}, hace(e.created)));
    }));
  };
  draw();
  const off = feed.on(draw);
  feed.load().catch(() => grid.replaceChildren(el("p", { class: "in-none" }, "No se pudo leer el historial.")));
  return { node: el("section", { class: "in-row" }, rowHead("Recientes, de todos tus espacios", "#/biblioteca", "Abrir Biblioteca"), grid), dispose: off };
}

// ------------------------------------------------------------------ the page
export function inicioView() {
  const top = el("div", { class: "in-top" });
  const rows = el("div", { class: "in-rows" });
  const recent = recentRow();
  const useMode = (mode) => {
    draft.modo = mode; draft.formato = null;
    drawTop();
    const box = document.getElementById("in-composer");
    box?.scrollIntoView({ behavior: "smooth", block: "center" });
    box?.querySelector("textarea")?.focus({ preventScroll: true });
  };
  const drawTop = () => {
    const esp = currentEspacio();
    // the heading blurs in letter by letter the first time Inicio opens, not on every filter change
    top.replaceChildren(blurReveal("h1", "¿Qué quieres crear?", "display", !revealed), composer(esp, drawTop), pills(esp));
    revealed = true;
  };
  const drawRows = () => {
    const esp = currentEspacio();
    const sites = sitesRow(esp);
    const models = modelsRow(esp, useMode);
    rows.replaceChildren(...[
      toolsRow(esp),
      el("div", { class: `in-split${sites ? "" : " no-sites"}` }, sites ?? recent.node, models),
    ].filter(Boolean), ...(sites ? [recent.node] : []));
  };
  const draw = () => { drawTop(); drawRows(); };
  draw();
  const off = onEspacio(draw);
  const node = el("div", { class: "page in" }, top, rows);
  return { node, active: "inicio", dispose: () => { off(); recent.dispose(); } };
}

/** The top bar's workspace picker. Choosing one opens Inicio filtered by it. */
let pickerLabel = null;
onEspacio((e) => { if (pickerLabel) pickerLabel.textContent = e.nombre; });
export function espacioPicker() {
  pickerLabel = el("b", {}, currentEspacio().nombre);
  const btn = el("button", { class: "sx-esp", type: "button", "aria-haspopup": "dialog", "aria-label": "Cambiar espacio" },
    el("span", {}, "Espacio"), pickerLabel, icon("chevD"));
  btn.onclick = () => {
    const now = currentEspacio().id;
    popover(btn, el("div", {}, ...ESPACIOS.map((e) => el("button", { class: "opt", type: "button", "aria-selected": String(e.id === now),
      onclick: () => {
        closePopover();
        setEspacio(e.id);
        if (location.hash && location.hash !== "#/") location.hash = "#/";
      } }, e.nombre, el("span", { class: "chk" }, icon("check"))))), { align: "end" });
  };
  return btn;
}

