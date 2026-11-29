// Cotizaciones (#/cotizaciones): the quote requests people sent from /cotizar (server/somi-puerta.ts), newest first.
// Admins only: the server answers 403 to anyone else, and the account menu (somi-xl-account.js) shows the link only
// to an admin. Locally, with no accounts, the one owner of the studio sees it too, as they see every run.
// Spanish only, like the rest of what Somi reads and clients write.
import { el, api } from "./util.js";

const CSS = `
.cz-list{display:grid;gap:12px;margin-top:20px}
.cz-item{display:grid;gap:10px;padding:18px 20px;border-radius:20px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}
.cz-top{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 16px}
.cz-top b{font-size:16px;font-weight:600}
.cz-top time{color:var(--dim);font-size:12.5px}
.cz-meta{display:flex;flex-wrap:wrap;gap:8px}
.cz-meta a,.cz-meta span{display:inline-flex;align-items:center;height:30px;padding:0 12px;border-radius:9999px;background:var(--panel-2);
  color:var(--ink);font-size:13px;text-decoration:none}
.cz-meta a:hover{background:var(--panel-3)}
.cz-item p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.55}
`;

let styled = false;
function style() {
  if (styled) return;
  styled = true;
  document.head.append(el("style", {}, CSS));
}

const fecha = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** mailto: for an address, wa.me for a number (digits only, as WhatsApp's link asks). */
function contactLink(c) {
  if (EMAIL.test(c)) return el("a", { href: `mailto:${c}` }, c);
  const digits = c.replace(/\D/g, "");
  return digits.length >= 7 ? el("a", { href: `https://wa.me/${digits}`, target: "_blank", rel: "noopener" }, `WhatsApp ${c}`) : el("span", {}, c);
}

function item(c) {
  const when = new Date(c.fecha);
  return el("article", { class: "cz-item" },
    el("div", { class: "cz-top" }, el("b", {}, c.nombre),
      el("time", { datetime: c.fecha }, Number.isNaN(when.getTime()) ? c.fecha : fecha.format(when))),
    el("div", { class: "cz-meta" },
      contactLink(c.contacto),
      c.plantilla ? el("span", {}, c.plantilla_texto ?? `Plantilla: ${c.plantilla_nombre ?? c.plantilla}`) : null,
      c.presupuesto ? el("span", {}, `Presupuesto: ${c.presupuesto}`) : null),
    el("p", {}, c.necesidad));
}

export function cotizacionesView() {
  style();
  const body = el("div", { class: "cz-list" }, el("p", { class: "help" }, "Cargando las solicitudes…"));
  const node = el("div", { class: "page sx" },
    el("header", { class: "sx-head" },
      el("h1", { class: "display" }, "Cotizaciones"),
      el("p", {}, "Lo que nos escribieron desde Cotizar mi proyecto, lo más reciente primero.")),
    body);
  api("/api/cotizaciones").then(({ cotizaciones }) => {
    body.replaceChildren(...(cotizaciones.length ? cotizaciones.map(item) : [el("div", { class: "empty" }, "Todavía no llega ninguna solicitud.")]));
  }).catch((e) => {
    body.replaceChildren(el("div", { class: "empty" }, e.status === 403 ? "Esta sección es solo para administradores." : e.message));
  });
  return { node, active: "cotizaciones" };
}
