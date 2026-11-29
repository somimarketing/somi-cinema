// The account button in the top bar, on the hosted studio with accounts (server/somi-auth.ts): who is signed in,
// their plan, the runs left today, and the way out. An admin also sees today's usage of every account, and the way to
// the quote requests from /cotizar (#/cotizaciones, somi-xl-cotizaciones.js).
// Without accounts (locally, on a pod) /api/account answers null and the button never shows.
// Spanish only: it is client-facing, and the design system makes client-facing text Spanish.
import { el, icon, api, popover, closePopover, toast } from "./util.js";

let account = null;

async function load() {
  try { account = await api("/api/account"); } catch { account = null; }
  return account;
}

function today(a) {
  if (a.runs_per_day === null) return "Sin límite diario.";
  if (a.runs_per_day === 0) return "Tu cuenta todavía no tiene corridas. Escríbenos para activarla.";
  return `Te quedan ${a.runs_left} de ${a.runs_per_day} corridas hoy. Se renuevan a las 00:00 UTC.`;
}

function signOut() {
  // a real form POST: the server clears the cookies and sends the door back
  const f = el("form", { method: "post", action: "/auth/logout", hidden: "" });
  document.body.append(f);
  f.submit();
}

async function usageList() {
  const box = el("div", { style: { display: "grid", gap: "4px", fontSize: "12.5px" } }, el("p", { class: "help" }, "Cargando el uso de hoy…"));
  try {
    const u = await api("/api/account/usage");
    box.replaceChildren(el("p", { class: "help" }, `Hoy: ${u.runs} corridas de ${u.accounts.length} ${u.accounts.length === 1 ? "cuenta" : "cuentas"}.`),
      ...u.accounts.slice(0, 8).map((x) => el("div", { style: { display: "flex", justifyContent: "space-between", gap: "12px" } },
        el("span", { class: "dim", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, x.email), el("b", {}, String(x.runs)))));
  } catch (e) {
    box.replaceChildren(el("p", { class: "help" }, e.message));
  }
  return box;
}

/** The button; it stays hidden until the server says there is an account. */
export function accountButton() {
  const btn = el("button", { class: "icon-btn somi-xl-account", type: "button", title: "Tu cuenta", "aria-label": "Tu cuenta",
    "aria-haspopup": "dialog", hidden: "" }, icon("user"));
  load().then((a) => { if (a) btn.hidden = false; });
  btn.onclick = async () => {
    const a = (await load()) ?? account;
    if (!a) { toast("Tu sesión terminó. Vuelve a entrar.", { error: true }); return; }
    const lines = [
      el("div", { style: { display: "grid", gap: "2px" } },
        el("b", { style: { overflow: "hidden", textOverflow: "ellipsis" } }, a.email),
        el("span", { class: "dim", style: { fontSize: "12.5px" } }, a.admin ? "Administrador" : `Plan ${a.plan.name}`)),
      el("p", { class: "help" }, today(a)),
    ];
    if (a.billing?.available && !a.admin) {
      lines.push(el("button", { class: "btn small", type: "button", onclick: async () => {
        try { const r = await api("/api/account/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan: "pro" }) }); location.href = r.url; }
        catch (e) { toast(e.message, { error: true }); }
      } }, icon("spark"), "Más corridas"));
    }
    if (a.admin) lines.push(await usageList(), el("a", { class: "btn small", href: "#/cotizaciones", onclick: closePopover }, icon("send"), "Cotizaciones"));
    lines.push(el("button", { class: "btn small", type: "button", onclick: signOut }, "Salir"));
    popover(btn, el("div", { class: "pad", style: { width: "280px", display: "grid", gap: "12px" } }, ...lines), { align: "end" });
  };
  return btn;
}
