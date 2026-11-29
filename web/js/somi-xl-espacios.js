// SOMI XL workspaces (espacios): one per industry, as a presentation layer over the same catalogue. No app.json
// carries a workspace tag, so this file maps each workspace to app ids instead of editing a manifest. An id the
// catalogue does not list (the cloud only lists the apps it can run) is skipped wherever it is shown.
//
// The chosen workspace lives in the URL as ?espacio=<id>, so each industry has its own link (xl.somi.city/?espacio=
// arquitectura) for an ad. Nothing else is stored: no param means Todos.

/** Display names in Spanish for the apps Inicio shows. Anything missing falls back to the app's own name. */
export const NOMBRES = {
  "product-shot": "Foto de producto", relight: "Reiluminar", "camera-moves": "Movimientos de cámara", "sketch-to-real": "Boceto a realista",
  "remove-bg": "Quitar fondo", upscale: "Ampliar resolución", "cinema-studio": "Cinema Studio", "cinema-video": "Cinema Studio en video",
  shots: "Planos", "extend-video": "Extender video", reshoot: "Volver a filmar", "vfx-day-to-night": "Día a noche", dub: "Doblaje",
  "color-grade": "Gradación de color", headshot: "Retrato de estudio", "skin-enhancer": "Mejorar piel", "expand-image": "Expandir imagen",
  "style-reference": "Estilo de referencia", billboard: "Espectacular", "ugc-shot": "Foto UGC", poster: "Póster", packshot: "Packshot",
  "giant-product": "Producto gigante", "fridge-ad": "Refrigerador", "render-3d": "Render 3D", "depth-map": "Mapa de profundidad",
  angles: "Ángulos", moodboard: "Moodboard", inpaint: "Edición por zonas", edit: "Editar con palabras", transitions: "Transiciones",
  morph: "Transformaciones", effects: "Efectos", "video-remove-bg": "Quitar fondo de video", smooth: "Cámara lenta", styles: "Estilos",
  "mixed-media": "Mixed media",
};

/**
 * id: the ?espacio= value. prompt: the composer's placeholder. modo: which the composer starts on. formato: its
 * preferred aspect, used when the app offers it. apps: best first, Inicio shows the first six present. modelos: the
 * MODELS names (catalog.js) to suggest, best first, each shown only if its own app is in the catalogue.
 */
export const ESPACIOS = [
  { id: "todos", nombre: "Todos", prompt: "Describe una imagen o un video. Por ejemplo: casa frente al mar en San Carlos al atardecer",
    modo: "imagen", formato: "16:9",
    apps: ["product-shot", "relight", "camera-moves", "sketch-to-real", "remove-bg", "upscale"],
    modelos: ["FLUX 3 Image Klein", "MiniMax H3", "LTX-2.5 22B"] },
  { id: "cine", nombre: "Cine", prompt: "Describe el plano. Por ejemplo: travelling lento por un muelle de noche, niebla baja",
    modo: "video", formato: "16:9",
    apps: ["camera-moves", "cinema-studio", "cinema-video", "shots", "extend-video", "reshoot", "vfx-day-to-night", "dub"],
    modelos: ["MiniMax H3", "LTX-2.5 22B", "Wan 2.2 Fun Camera"] },
  { id: "fotografia", nombre: "Fotografía", prompt: "Describe la foto. Por ejemplo: retrato de perfil con luz de ventana, fondo gris",
    modo: "imagen", formato: "4:5",
    apps: ["headshot", "relight", "upscale", "skin-enhancer", "remove-bg", "expand-image", "color-grade"],
    modelos: ["FLUX 3 Image Klein", "SeedVR2 3B", "Qwen-Image-Edit 2509"] },
  { id: "publicidad", nombre: "Publicidad", prompt: "Describe el anuncio. Por ejemplo: botella de salsa sobre roca volcánica, luz dura",
    modo: "imagen", formato: "9:16",
    apps: ["product-shot", "billboard", "ugc-shot", "poster", "packshot", "giant-product", "fridge-ad"],
    modelos: ["FLUX 3 Image Klein", "MiniMax H3", "LTX-2.5 22B"] },
  { id: "arquitectura", nombre: "Arquitectura", prompt: "Describe el espacio. Por ejemplo: casa de concreto aparente en el desierto de Sonora, hora dorada",
    modo: "imagen", formato: "16:9",
    apps: ["sketch-to-real", "vfx-day-to-night", "relight", "render-3d", "depth-map", "expand-image", "angles"],
    modelos: ["FLUX 3 Image Klein", "Qwen-Image-Edit 2509", "Wan 2.2 Fun Camera"] },
  { id: "interiorismo", nombre: "Interiorismo", prompt: "Describe la habitación. Por ejemplo: sala con piso de barro, lino crudo, luz de mañana",
    modo: "imagen", formato: "4:3",
    apps: ["moodboard", "inpaint", "relight", "sketch-to-real", "render-3d", "upscale", "edit"],
    modelos: ["FLUX 3 Image Klein", "Qwen-Image-Edit 2509", "Krea 2 Turbo"] },
  { id: "motion", nombre: "Motion graphics", prompt: "Describe el movimiento. Por ejemplo: formas que se doblan como papel y forman un logo",
    modo: "video", formato: "1:1",
    apps: ["transitions", "morph", "effects", "video-remove-bg", "smooth", "styles", "mixed-media"],
    modelos: ["Wan 2.1 I2V 14B", "LTX-2.5 22B", "Wan Animate 2"] },
];

/** Real site templates for the "Plantillas de sitio" row: { id, nombre, espacios: [ids], imagen }. Empty until the
 *  sitios/ templates land (PRs #3 and #6); while it is empty Inicio hides the row. Never put a template here that
 *  does not exist. */
export const PLANTILLAS = [];

const byEspacio = new Map(ESPACIOS.map((e) => [e.id, e]));
export const espacioById = (id) => byEspacio.get(id) ?? byEspacio.get("todos");

/** The workspace in the URL, or Todos. */
export function currentEspacio() {
  const id = new URLSearchParams(location.search).get("espacio");
  return espacioById(id);
}

const EVENT = "somi:espacio";

/** Put a workspace in the URL (keeping the hash and any other param) and tell whoever listens. */
export function setEspacio(id) {
  const params = new URLSearchParams(location.search);
  if (!id || id === "todos") params.delete("espacio"); else params.set("espacio", id);
  const q = params.toString();
  history.replaceState(history.state, "", `${location.pathname}${q ? `?${q}` : ""}${location.hash}`);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: espacioById(id) }));
}

/** Call fn(espacio) whenever the workspace changes; returns the unsubscribe. */
export function onEspacio(fn) {
  const h = (e) => fn(e.detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
}
