// The cart of SOMI XL's public pages: the home (server/somi-puerta-galeria.ts) and /plantillas (server/somi-plantillas.ts).
// There is no payment yet and no prices, so the cart is a list of templates kept in the browser (localStorage
// "somi-xl-carrito", at most CARRITO_MAX) that becomes one quote request: its "Cotizar mi pedido" opens
// /cotizar?carrito=<slug>,<slug> with every name on the form (server/somi-puerta.ts), and the thank-you after a send
// from the cart empties it.
//   carritoBoton(slug, nombre)  "Agregar al carrito" for one template; once it is in, "En el carrito" opens the drawer
//   CARRITO_ABRE                the bag in the top bar, with the count
//   CARRITO_DRAWER              the drawer: a modal <dialog> (focus stays in it, Escape closes it, focus goes back)
//   CARRITO_CSS, CARRITO_SCRIPT
// Without JavaScript every piece stays hidden, and "Lo quiero" still asks for one template.
// The CSS reads each page's own colours: --fg or --text, --dim or --muted, --primary or --fill, and so on.

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const svg = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
// Lucide (ISC): shopping-bag, plus, check, x
const BOLSA = svg('<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>');
const MAS = svg('<path d="M5 12h14"/><path d="M12 5v14"/>');
const LISTO = svg('<path d="M20 6 9 17l-5-5"/>');
const CERRAR = svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');

export const CARRITO_KEY = "somi-xl-carrito";
export const CARRITO_MAX = 12;

/** The button for one template. `clase` adds the page's own look (the hero's dark pill sits on the preview). */
export function carritoBoton(slug: string, nombre: string, clase = ""): string {
  return `<button type="button" class="k-add${clase ? ` ${clase}` : ""}" data-carrito="${esc(slug)}" data-nombre="${esc(nombre)}" hidden>`
    + `<span class="k-mas">${MAS}</span><span class="k-listo">${LISTO}</span><span class="k-t">Agregar al carrito</span>`
    + `<span class="sr"> ${esc(nombre)}</span></button>`;
}

export const CARRITO_ABRE = `<button type="button" class="k-abre" aria-haspopup="dialog" aria-label="Carrito, vacío" hidden>${BOLSA}<span class="k-n" hidden>0</span></button>`;

export const CARRITO_DRAWER = `<dialog class="k-drawer" aria-labelledby="k-titulo">
<div class="k-head"><h2 id="k-titulo">Tu carrito</h2><button type="button" class="k-cerrar" aria-label="Cerrar el carrito">${CERRAR}</button></div>
<ul class="k-lista"></ul>
<p class="k-vacio">Tu carrito está vacío. Agrega las plantillas que te gusten y las cotizamos juntas.</p>
<div class="k-pie"><p class="k-nota">Aún no cobramos en línea: te mandamos la cotización de todo tu pedido.</p>
<a class="k-ir" href="/cotizar">Cotizar mi pedido</a></div>
</dialog><p class="sr k-vivo" aria-live="polite"></p>`;

export const CARRITO_CSS = `
.k-add{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:9999px;
  border:1px solid var(--field-line,var(--line-2));background:var(--raised);color:var(--fg,var(--text));font:inherit;font-size:14px;font-weight:600;
  line-height:1;white-space:nowrap;cursor:pointer;transition:background 160ms cubic-bezier(.23,1,.32,1),transform 90ms cubic-bezier(.23,1,.32,1)}
.k-add[hidden]{display:none}
.k-add:hover{background:var(--quiet)}
.k-add:active{transform:scale(.97)}
.k-add .ic{width:16px;height:16px}
.k-add .k-listo,.k-add.en .k-mas{display:none}
.k-add.en .k-listo{display:block}
.k-add.oscuro{border-color:var(--primary,var(--fill));background:var(--primary,var(--fill));color:var(--on-primary,var(--fill-ink));
  box-shadow:0 10px 24px -10px rgb(28 28 28 / .55)}
.k-add.oscuro:hover{background:#333333}
.k-abre{position:relative;display:grid;place-items:center;width:44px;height:44px;flex:none;padding:0;border:1px solid var(--field-line,var(--line-2));
  border-radius:9999px;background:var(--raised);color:var(--fg,var(--text));cursor:pointer}
.k-abre[hidden]{display:none}
.k-abre:hover{background:var(--quiet)}
.k-abre .ic{width:18px;height:18px;display:block}
.k-n{position:absolute;top:-4px;right:-4px;display:grid;place-items:center;min-width:20px;height:20px;padding:0 5px;border-radius:9999px;
  background:var(--primary,var(--fill));color:var(--on-primary,var(--fill-ink));font-size:11px;font-weight:700;line-height:1;
  font-variant-numeric:tabular-nums;box-shadow:0 0 0 2px var(--bg)}
.k-n[hidden]{display:none}
.k-n.salta{animation:k-salta 320ms cubic-bezier(.23,1,.32,1)}
@keyframes k-salta{40%{transform:scale(1.3)}}
.k-drawer{position:fixed;inset:0 0 0 auto;width:min(420px,calc(100% - 40px));height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;
  background:var(--raised);color:var(--fg,var(--text));box-shadow:-24px 0 60px -30px rgb(28 28 28 / .45)}
.k-drawer[open]{display:flex;flex-direction:column;animation:k-entra 280ms cubic-bezier(.23,1,.32,1)}
.k-drawer::backdrop{background:rgb(28 28 28 / .32)}
@keyframes k-entra{from{transform:translateX(100%)}}
.k-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 20px 12px 24px}
.k-head h2{margin:0;font-size:22px;font-weight:600;letter-spacing:-.02em}
.k-cerrar{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:9999px;background:var(--quiet);
  color:var(--fg,var(--text));cursor:pointer}
.k-cerrar .ic{width:18px;height:18px;display:block}
.k-lista{flex:1;overflow:auto;margin:0;padding:4px 24px;list-style:none}
.k-lista li{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;border-bottom:1px solid var(--line)}
.k-lista b{font-weight:600;font-size:15px}
.k-quitar{height:36px;padding:0 12px;border:0;border-radius:9999px;background:none;color:var(--dim,var(--muted));font:inherit;font-size:13px;
  text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.k-quitar:hover{background:var(--quiet);color:var(--fg,var(--text))}
.k-vacio{flex:1;margin:0;padding:8px 24px;color:var(--dim,var(--muted));text-wrap:pretty}
.k-vacio[hidden],.k-pie[hidden]{display:none}
.k-pie{display:grid;gap:14px;padding:18px 24px 24px;border-top:1px solid var(--line)}
.k-nota{margin:0;color:var(--dim,var(--muted));font-size:13px;text-wrap:pretty}
.k-ir{display:flex;align-items:center;justify-content:center;height:50px;border-radius:9999px;background:var(--primary,var(--fill));
  color:var(--on-primary,var(--fill-ink));font-weight:600;font-size:15px;text-decoration:none}
.k-ir:hover{opacity:.88}
.k-add:focus-visible,.k-abre:focus-visible,.k-cerrar:focus-visible,.k-quitar:focus-visible,.k-ir:focus-visible{outline:2px solid var(--focus,var(--ring));outline-offset:3px}
@media (prefers-reduced-motion:reduce){.k-add{transition:none}.k-add:active{transform:none}.k-drawer[open],.k-n.salta{animation:none}}
`;

// Reads and writes the list, paints every button and the count, and keeps other tabs in step (the storage event).
// Names come from the page's own data attributes and are only ever set as text.
export const CARRITO_SCRIPT = `<script>(function(){
var K=${JSON.stringify(CARRITO_KEY)},MAX=${CARRITO_MAX},d=document,dlg=d.querySelector(".k-drawer");if(!dlg||!dlg.showModal)return;
var lista=dlg.querySelector(".k-lista"),vacio=dlg.querySelector(".k-vacio"),pie=dlg.querySelector(".k-pie"),ir=dlg.querySelector(".k-ir"),
  vivo=d.querySelector(".k-vivo"),abre=[].slice.call(d.querySelectorAll(".k-abre")),quieto=matchMedia("(prefers-reduced-motion: reduce)");
function lee(){try{var v=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(v)?v.filter(function(x){
  return x&&typeof x.slug==="string"&&/^[a-z0-9-]{1,40}$/.test(x.slug)&&typeof x.nombre==="string"}).slice(0,MAX):[]}catch(e){return[]}}
function guarda(l){try{localStorage.setItem(K,JSON.stringify(l))}catch(e){}}
function cuantas(n){return n===1?"1 plantilla":n+" plantillas"}
function pinta(){var l=lee(),n=l.length;
  abre.forEach(function(b){b.hidden=false;var c=b.querySelector(".k-n");c.textContent=n;c.hidden=!n;b.setAttribute("aria-label",n?"Carrito, "+cuantas(n):"Carrito, vacío")});
  [].forEach.call(d.querySelectorAll("[data-carrito]"),function(b){b.hidden=false;var en=l.some(function(x){return x.slug===b.dataset.carrito});
    b.classList.toggle("en",en);b.querySelector(".k-t").textContent=en?"En el carrito":"Agregar al carrito"});
  lista.textContent="";l.forEach(function(x){var li=d.createElement("li"),b=d.createElement("b"),q=d.createElement("button"),s=d.createElement("span");
    b.textContent=x.nombre;q.type="button";q.className="k-quitar";q.dataset.quita=x.slug;q.textContent="Quitar";s.className="sr";s.textContent=" "+x.nombre;
    q.appendChild(s);li.appendChild(b);li.appendChild(q);lista.appendChild(li)});
  vacio.hidden=!!n;pie.hidden=!n;lista.hidden=!n;ir.href="/cotizar?carrito="+l.map(function(x){return x.slug}).join(",")}
function dice(t){vivo.textContent="";setTimeout(function(){vivo.textContent=t},40)}
function salta(){if(quieto.matches)return;abre.forEach(function(b){var c=b.querySelector(".k-n");c.classList.remove("salta");void c.offsetWidth;c.classList.add("salta")})}
function abrir(){pinta();if(!dlg.open)dlg.showModal()}
d.addEventListener("click",function(e){var t=e.target.closest?e.target:null;if(!t)return;
  var add=t.closest("[data-carrito]");if(add){var l=lee(),s=add.dataset.carrito;
    if(l.some(function(x){return x.slug===s}))return abrir();
    if(l.length>=MAX){dice("Tu carrito ya tiene "+MAX+" plantillas.");return abrir()}
    l.push({slug:s,nombre:add.dataset.nombre||s});guarda(l);pinta();salta();dice("Agregaste "+(add.dataset.nombre||s)+" al carrito. Llevas "+cuantas(l.length)+".");return}
  if(t.closest(".k-abre"))return abrir();
  if(t.closest(".k-cerrar"))return dlg.close();
  var q=t.closest("[data-quita]");if(q){var s2=q.dataset.quita,l2=lee(),i=l2.findIndex(function(x){return x.slug===s2}),fue=i>=0?l2[i].nombre:s2;
    l2=l2.filter(function(x){return x.slug!==s2});guarda(l2);pinta();
    var resto=lista.querySelectorAll(".k-quitar");(resto[Math.min(i,resto.length-1)]||dlg.querySelector(".k-cerrar")).focus();
    dice("Quitaste "+fue+". "+(l2.length?"Quedan "+cuantas(l2.length)+".":"Tu carrito está vacío."));return}
  if(t===dlg)dlg.close()});
addEventListener("storage",function(e){if(e.key===K)pinta()});
window.SomiCarrito={pinta:pinta};pinta()})();</script>`;

/** Run on the thank-you after a send from the cart: the order is in, so the cart starts again empty. */
export const CARRITO_VACIA = `<script>try{localStorage.removeItem(${JSON.stringify(CARRITO_KEY)})}catch(e){}</script>`;
