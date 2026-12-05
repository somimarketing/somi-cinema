// SOMI XL's front door: what someone who is not signed in finds at xl.somi.city, and the way to ask for a quote.
//   GET  /                      signed out, with accounts on: the template gallery (server/somi-puerta-galeria.ts)
//                               (server.ts serves it from its accounts gate through chooser(); signed in, / is the studio)
//   GET  /entrar[?para=imagen|video]   the sign-in door (somi-door.ts authDoor(), unchanged). `para` is remembered in
//                               the cookie xl_para, and /auth/callback (somi-auth.ts) lands there instead of / after the
//                               sign-in. Already signed in: straight there. Only the keys of DESTINOS are accepted, and
//                               the cookie holds the key, never an address: nothing a visitor writes becomes a redirect.
//   GET  /cotizar[?plantilla=<slug>]   the quote form, with the template prefilled (plantillas/catalogo.json names it)
//   POST /cotizar               form-encoded; one JSON line in <FREEFIELD_OUT>/cotizaciones.jsonl, then 303 to
//   GET  /cotizar/gracias       the thank-you page
//   GET  /api/cotizaciones      every quote request, newest first: an admin's (server.ts routes it after the gate)
//
// On only with accounts (SUPABASE_URL) or locally with no guard at all. On a pod behind its passcode nothing here
// answers and the passcode door stays exactly as it was.
//
// The home is one self-contained page, as the door is: a visitor who is not signed in cannot load the studio's
// files, so its CSS, its script and its marks are all inline.
//
// The quote form keeps the limits of the free tools (server/somi-tools.ts, PR #4): a count per visitor's address and
// a ceiling for everyone per UTC day, a hidden field and a minimum time to fill it. Addresses are never written
// down, here or in the quotes: the count keeps an HMAC of each address under a key replaced every day.
//   XL_COTIZAR_PER_IP    quote requests per address per UTC day (default 5)
//   XL_COTIZAR_PER_DAY   quote requests per UTC day across everyone (default 100)
//   FREEFIELD_PLANTILLAS where catalogo.json lives (default <repo>/plantillas), as server/somi-plantillas.ts reads it
//   FREEFIELD_PUBLIC_URL the address in the pages' og:url (default https://xl.somi.city), as server/somi-tools.ts reads it
// Requests from other sites never get here: server.ts's foreign() refuses a cross-site POST first.
//
// The form shows the simplified privacy notice next to its button (LFPDPPP 2025, art. 16 fr. II with art. 15 frs. I
// to IV) and links Somi's full notice. Every fact in it is read from that full notice at somi.city/privacy (updated
// 28 Nov 2026): the responsible party, its domicile, the address for ARCO requests and the purposes. If that page
// changes, change AVISO below with it.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCookies } from "./guard.ts";
import { authDoor } from "./somi-door.ts";
import { INTRO_CSS, INTRO_HEAD_SIEMPRE, INTRO_MARKUP, introScript } from "./somi-intro.ts";
import type { Account } from "./somi-auth.ts";
import { galeriaPage } from "./somi-puerta-galeria.ts";
import { FAVICON_LINK, shareImageTags } from "./somi-marca.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------------------------------------------
// Where a sign-in lands

/** The only places a sign-in can be sent: the studio's own hash routes (web/js/main.js, #/app/<id>). */
export const DESTINOS = { imagen: "/#/app/create-image", video: "/#/app/h3-video" } as const;
type Destino = keyof typeof DESTINOS;
const PARA = "xl_para";
const isDestino = (v: unknown): v is Destino => typeof v === "string" && Object.hasOwn(DESTINOS, v);

/** Where /auth/callback sends someone who just signed in: the remembered destination, else the studio's home. */
export function landing(cookieHeader: string | undefined): string {
  const want = parseCookies(cookieHeader)[PARA];
  return isDestino(want) ? DESTINOS[want] : "/";
}

// An hour, as long as a magic link lives (somi-auth.ts). SameSite=Lax: it must come back on the top-level GET from
// Supabase's redirect after Google.
const attrs = (secure: boolean, maxAge: number) => `Path=/; HttpOnly; ${secure ? "Secure; " : ""}SameSite=Lax; Max-Age=${maxAge}`;
export const landingCookie = (key: Destino, secure: boolean) => `${PARA}=${key}; ${attrs(secure, 3600)}`;
export const clearLanding = (secure: boolean) => `${PARA}=; ${attrs(secure, 0)}`;

// ---------------------------------------------------------------------------------------------------------------
// Who is asking, and how many requests they have left.
// This mirrors clientAddress() and FreeQuota in server/somi-tools.ts (PR #4), deliberately the same approach and
// nearly the same code: once #4 lands, both should share one helper instead of keeping two copies.

/** The address to count: the visitor's own, as the proxy in front saw it, IPv6 cut to its /64. */
export function clientAddress(req: { headers: Record<string, string | string[] | undefined>; socket?: { remoteAddress?: string } },
  trustForwarded: boolean): string {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  // Vercel overwrites X-Forwarded-For with the client's address, and Modal appends its own hop after it: the first
  // entry is the visitor. Locally nothing is in front, so the header is ignored and the socket is the visitor.
  const forwarded = trustForwarded ? one(req.headers["x-forwarded-for"]).split(",")[0].trim() : "";
  let ip = (forwarded || req.socket?.remoteAddress || "").replace(/^\[|\]$/g, "");
  if (ip.startsWith("::ffff:") && isIP(ip.slice(7)) === 4) ip = ip.slice(7);
  if (isIP(ip) === 6) return expand6(ip).slice(0, 4).join(":") + "::/64";
  return isIP(ip) === 4 ? ip : "unknown";
}

function expand6(ip: string): string[] {
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...h, ...Array(8 - h.length - t.length).fill("0"), ...t] : h;
  return groups.map((g) => g.toLowerCase().replace(/^0+(?=.)/, ""));
}

type QuotaState = { day: string; key: string; total: number; ips: Record<string, number> };

/** Requests per address and for everyone, per UTC day. Mirrors FreeQuota in server/somi-tools.ts. */
export class DailyQuota {
  readonly perIp: number;
  readonly perDay: number;
  private readonly file?: string;
  private readonly now: () => Date;
  private state: QuotaState;

  constructor(opts: { perIp?: number; perDay?: number; file?: string; now?: () => Date } = {}) {
    this.perIp = opts.perIp ?? 5;
    this.perDay = opts.perDay ?? 100;
    this.file = opts.file;
    this.now = opts.now ?? (() => new Date());
    this.state = this.load();
  }

  /** Why this address may not send now, or null. */
  refuse(address: string): "visitor" | "everyone" | null {
    this.roll();
    if ((this.state.ips[this.hash(address)] ?? 0) >= this.perIp) return "visitor";
    if (this.state.total >= this.perDay) return "everyone";
    return null;
  }

  record(address: string): void {
    this.roll();
    const h = this.hash(address);
    this.state.ips[h] = (this.state.ips[h] ?? 0) + 1;
    this.state.total += 1;
    this.save();
  }

  private hash(address: string): string {
    return createHmac("sha256", this.state.key).update(address).digest("hex").slice(0, 32);
  }

  private today(): string {
    return this.now().toISOString().slice(0, 10);
  }

  private fresh(): QuotaState {
    return { day: this.today(), key: randomBytes(32).toString("hex"), total: 0, ips: {} };
  }

  private roll(): void {
    if (this.state.day !== this.today()) this.state = this.fresh();   // a new key: yesterday's hashes match no one
  }

  private load(): QuotaState {
    try {
      if (this.file && existsSync(this.file)) {
        const s = JSON.parse(readFileSync(this.file, "utf-8"));
        if (typeof s.day === "string" && typeof s.key === "string" && Number.isInteger(s.total) && s.ips && typeof s.ips === "object") {
          return s.day === this.today() ? s : this.fresh();
        }
      }
    } catch { /* a damaged file starts the day again */ }
    return this.fresh();
  }

  private save(): void {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.state) + "\n");
    renameSync(tmp, this.file);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The quote form

/** What the form accepts, field by field. */
export const LIMITES = { nombre: 80, contacto: 120, necesidad: 2000, presupuesto: 120 } as const;
/** Faster than this, it was not a person typing. */
export const MIN_FILL_MS = 3000;
const MAX_BODY = 16 * 1024;
const SLUG = /^[a-z0-9-]{1,40}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const DICE = {
  nombre: "Escribe tu nombre.",
  contacto: "Escribe un correo o un número de WhatsApp.",
  necesidad: "Cuéntanos qué necesitas.",
  largo: "Uno de los campos es demasiado largo. Acórtalo un poco.",
  rapido: "Fue muy rápido. Revisa tus datos y envía otra vez.",
  vencio: "La página llevaba mucho tiempo abierta. Revisa tus datos y envía otra vez.",
  visitante: "Ya recibimos varias solicitudes desde tu conexión hoy. Inténtalo de nuevo mañana.",
  todos: "Hoy recibimos muchas solicitudes. Inténtalo de nuevo mañana.",
  formulario: "No pudimos leer el formulario. Recarga la página y envía otra vez.",
} as const;

/** Somi's own privacy notice, as published at somi.city/privacy: the facts the form's simplified notice repeats. */
export const AVISO = {
  url: "https://somi.city/privacy",
  responsable: "Somi AI Solutions & Marketing",
  domicilio: "Guaymas, Sonora, México",
  correo: "office@somi.city",
} as const;

/** An email address, or a phone number for WhatsApp (7 to 15 digits, spaces, dashes, dots and brackets allowed). */
export function contactoValido(v: string): boolean {
  if (EMAIL.test(v)) return true;
  if (!/^\+?[\d\s().-]+$/.test(v)) return false;
  const digits = v.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export type Cotizacion = {
  fecha: string; nombre: string; contacto: string; necesidad: string; presupuesto: string | null; plantilla: string | null;
};

type Form = { nombre: string; contacto: string; necesidad: string; presupuesto: string; plantilla: string };

// control characters out (newlines stay in the long answer), the rest kept as typed
const clean = (v: string, keepLines = false) =>
  (keepLines ? v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "") : v.replace(/[\u0000-\u001f\u007f]/g, " ")).trim();

export type PuertaDeps = {
  /** accounts on (somi-auth.ts session()); null where there are none (locally) */
  session: ((req: IncomingMessage) => Promise<{ account: Account | null; cookies: string[] }>) | null;
  /** false on a pod behind its passcode: nothing here answers */
  enabled: boolean;
  outDir: string;
  plantillasDir?: string;
  /** false only where nothing sits in front of the server (local: X-Forwarded-For would be the visitor's own say) */
  trustForwarded: boolean;
  secure: (req: IncomingMessage) => boolean;
  perIp?: number;
  perDay?: number;
  now?: () => Date;
};

export type Puerta = ((req: IncomingMessage, res: ServerResponse, parts: string[], url: URL) => Promise<boolean>) & {
  /** the home (the template gallery), for server.ts's accounts gate: signed out at / */
  chooser(res: ServerResponse): void;
  /** GET /api/cotizaciones, after the gate: an admin with accounts, the one owner locally */
  api(req: IncomingMessage, res: ServerResponse, account: Account | null, hosted: boolean): void;
};

export function puertaFor(deps: PuertaDeps): Puerta {
  const env = process.env;
  const num = (v: string | undefined) => (v && /^\d+$/.test(v) ? Number(v) : undefined);
  const quota = new DailyQuota({ perIp: deps.perIp ?? num(env.XL_COTIZAR_PER_IP), perDay: deps.perDay ?? num(env.XL_COTIZAR_PER_DAY),
    file: join(deps.outDir, "cotizar-limits.json"), now: deps.now });
  const file = join(deps.outDir, "cotizaciones.jsonl");
  const plantillasDir = deps.plantillasDir ?? env.FREEFIELD_PLANTILLAS ?? join(ROOT, "plantillas");
  const now = deps.now ?? (() => new Date());
  // the form's time stamp is signed, so the minimum fill time cannot be skipped by writing an old one
  const key = randomBytes(32);
  const stamp = () => { const t = String(now().getTime()); return `${t}.${createHmac("sha256", key).update(t).digest("base64url")}`; };
  const stampAge = (v: string): number | null => {
    const [t, sig] = v.split(".");
    if (!t || !sig || !/^\d+$/.test(t)) return null;
    const want = Buffer.from(createHmac("sha256", key).update(t).digest("base64url"));
    const got = Buffer.from(sig);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    return now().getTime() - Number(t);
  };

  /** The catalogue's name for a slug, and whether it is a made-to-order example (grupo "medida") or a template. */
  function plantillaDe(slug: string): Plantilla | null {
    if (!SLUG.test(slug)) return null;
    try {
      const list = JSON.parse(readFileSync(join(plantillasDir, "catalogo.json"), "utf-8")) as { slug?: unknown; nombre?: unknown; grupo?: unknown }[];
      const hit = Array.isArray(list) ? list.find((p) => p && p.slug === slug) : undefined;
      if (hit && typeof hit.nombre === "string" && hit.nombre.trim()) return { nombre: hit.nombre.trim().slice(0, 80), medida: hit.grupo === "medida" };
    } catch { /* no catalogue yet: the slug is the name */ }
    return { nombre: slug, medida: false };
  }

  function form(res: ServerResponse, status: number, values: Partial<Form>, error?: string) {
    const plantilla = values.plantilla && SLUG.test(values.plantilla) ? values.plantilla : "";
    html(res, status, cotizarPage({ ...values, plantilla, plantillaDe: plantilla ? plantillaDe(plantilla) : null, stamp: stamp(), error }));
  }

  async function post(req: IncomingMessage, res: ServerResponse) {
    const type = String(req.headers["content-type"] ?? "");
    if (!type.startsWith("application/x-www-form-urlencoded")) return form(res, 400, {}, DICE.formulario);
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const c of req) {
      size += (c as Buffer).byteLength;
      if (size > MAX_BODY) return form(res, 413, {}, DICE.largo);
      chunks.push(c as Buffer);
    }
    const p = new URLSearchParams(Buffer.concat(chunks).toString("utf-8"));
    const v: Form = {
      nombre: clean(p.get("nombre") ?? ""), contacto: clean(p.get("contacto") ?? ""), necesidad: clean(p.get("necesidad") ?? "", true),
      presupuesto: clean(p.get("presupuesto") ?? ""), plantilla: SLUG.test(p.get("plantilla") ?? "") ? p.get("plantilla")! : "",
    };
    // the hidden field: a person never sees it, a form-filling script fills it. It is thanked and nothing is kept,
    // so it learns nothing to adapt to.
    if ((p.get("sitio") ?? "") !== "") return gracias(res);
    const age = stampAge(p.get("t") ?? "");
    if (age === null || age > 24 * 3600 * 1000) return form(res, 400, v, DICE.vencio);
    if (age < MIN_FILL_MS) return form(res, 400, v, DICE.rapido);
    if (v.nombre.length > LIMITES.nombre || v.contacto.length > LIMITES.contacto || v.necesidad.length > LIMITES.necesidad
      || v.presupuesto.length > LIMITES.presupuesto) return form(res, 400, v, DICE.largo);
    if (!v.nombre) return form(res, 400, v, DICE.nombre);
    if (!contactoValido(v.contacto)) return form(res, 400, v, DICE.contacto);
    if (!v.necesidad) return form(res, 400, v, DICE.necesidad);
    const address = clientAddress(req, deps.trustForwarded);
    const refused = quota.refuse(address);
    if (refused) return form(res, 429, v, refused === "visitor" ? DICE.visitante : DICE.todos);
    const entry: Cotizacion = { fecha: now().toISOString(), nombre: v.nombre, contacto: v.contacto, necesidad: v.necesidad,
      presupuesto: v.presupuesto || null, plantilla: v.plantilla || null };
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, JSON.stringify(entry) + "\n");   // one line, one request; the address is not in it
    quota.record(address);
    res.writeHead(303, { location: "/cotizar/gracias", "cache-control": "no-store" });
    res.end();
  }

  function gracias(res: ServerResponse) {
    res.writeHead(303, { location: "/cotizar/gracias", "cache-control": "no-store" });
    res.end();
  }

  const handle = async (req: IncomingMessage, res: ServerResponse, parts: string[], url: URL): Promise<boolean> => {
    if (!deps.enabled) return false;
    const method = (req.method ?? "GET").toUpperCase();
    const read = method === "GET" || method === "HEAD";
    if (parts.length === 1 && parts[0] === "entrar" && read) {
      const para = url.searchParams.get("para");
      const key = isDestino(para) ? para : null;
      const secure = deps.secure(req);
      const s = deps.session ? await deps.session(req) : { account: null, cookies: [] as string[] };
      for (const c of s.cookies) res.appendHeader("set-cookie", c);
      if (!deps.session || s.account) {   // signed in already (or no accounts here): straight there
        res.appendHeader("set-cookie", clearLanding(secure));
        res.writeHead(303, { location: key ? DESTINOS[key] : "/", "cache-control": "no-store" });
        res.end();
        return true;
      }
      // a known `para` is remembered; an unknown one is ignored, and none (the door's "Usar otro correo") keeps the
      // wish already made
      if (key) res.appendHeader("set-cookie", landingCookie(key, secure));
      html(res, 200, authDoor());
      return true;
    }
    if (parts[0] === "cotizar" && parts.length === 1) {
      if (read) {
        form(res, 200, { plantilla: url.searchParams.get("plantilla") ?? "" });
        return true;
      }
      if (method === "POST") {
        await post(req, res);
        return true;
      }
      res.writeHead(405, { allow: "GET, POST" });
      res.end();
      return true;
    }
    if (parts[0] === "cotizar" && parts.length === 2 && parts[1] === "gracias" && read) {
      html(res, 200, graciasPage());
      return true;
    }
    return false;
  };

  return Object.assign(handle, {
    chooser(res: ServerResponse) {
      html(res, 200, galeriaPage());
    },
    api(req: IncomingMessage, res: ServerResponse, account: Account | null, hosted: boolean) {
      const json = (status: number, body: unknown) => {
        res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
        res.end(JSON.stringify(body));
      };
      if ((req.method ?? "GET").toUpperCase() !== "GET") return json(405, { error: "Solo lectura." });
      // with accounts only an admin; without them only the one owner of a studio on their own machine
      if (account ? !account.admin : hosted) return json(403, { error: "Solo para administradores." });
      const list: (Cotizacion & { plantilla_nombre: string | null; plantilla_texto: string | null })[] = [];
      try {
        for (const line of readFileSync(file, "utf-8").split("\n")) {
          if (!line.trim()) continue;
          try {
            const c = JSON.parse(line) as Cotizacion;
            const p = c.plantilla ? plantillaDe(c.plantilla) : null;
            list.push({ ...c, plantilla_nombre: p?.nombre ?? null, plantilla_texto: p ? rotuloPlantilla(p) : null });
          } catch { /* a damaged line costs that line only */ }
        }
      } catch { /* none yet */ }
      list.sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
      json(200, { cotizaciones: list });
    },
  });
}

function html(res: ServerResponse, status: number, body: string) {
  res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  res.end(body);
}

// ---------------------------------------------------------------------------------------------------------------
// The pages

const BRAND = join(ROOT, "web", "brand");
function asset(name: string): string {
  try { return readFileSync(join(BRAND, name), "utf8"); } catch { return ""; }   // a missing file costs the artwork, never the page
}
// The XL icono (the brand's mark under 48px) and the somi wordmark, in currentColor so both themes draw them.
export const MARK = asset("xl-icono-midnight.svg").replace(/^<svg\b/, '<svg class="mark" aria-hidden="true"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "").replace(/fill="#1C1C1C"/i, 'fill="currentColor"');
export const SOMI = asset("somi-semibold-negro.svg").replace(/^<svg\b/, '<svg class="somi" role="img" aria-label="somi"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "").replace(/fill="#000000"/, 'fill="currentColor"');
const ICON = asset("somi-xl-icon.svg");
const FAVICON = ICON ? `data:image/svg+xml;base64,${Buffer.from(ICON).toString("base64")}` : "";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Lucide (ISC): image, clapperboard, arrow-up-right.
const svg = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const IC = {
  imagen: svg('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),
  video: svg('<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'),
  ir: svg('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'),
};

// Light by default; dark when the studio's own switch says so (web/js/somi-xl-theme.js, localStorage "somi-xl-theme").
// Set before the first paint, so the page never flashes the other stage.
const THEME = `<script>try{if(localStorage.getItem("somi-xl-theme")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}</script>`;

const BASE_CSS = `
:root{color-scheme:light;--bg:#f7f6f2;--raised:#ffffff;--quiet:#efeee9;--fg:#1c1c1c;--dim:#6b6b6b;--line:#e3e1db;--field:#f7f6f2;
  --field-line:#d9d6ce;--primary:#1c1c1c;--on-primary:#ffffff;--focus:#c8371f;--shadow:28 28 28}
:root[data-theme="dark"]{color-scheme:dark;--bg:#1c1c1c;--raised:#252525;--quiet:#2c2c2c;--fg:#f7f6f2;--dim:#a3a3a3;--line:#343434;
  --field:#1c1c1c;--field-line:#3d3d3d;--primary:#f7f6f2;--on-primary:#1c1c1c;--focus:#f9753a;--shadow:0 0 0}
*{box-sizing:border-box}
/* clip on body too: on a phone, html alone does not stop a wide child from widening the page */
html,body{overflow-x:clip}
body{margin:0;min-height:100svh;display:flex;flex-direction:column;background:var(--bg);color:var(--fg);
  font:15px/1.5 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}
:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.ic{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%;padding:20px 40px 0}
.lock{display:flex;align-items:center;gap:10px;color:var(--fg);text-decoration:none}
.mark{display:block;width:auto;height:22px}
.words{font-weight:300;font-size:14px;line-height:1;white-space:nowrap}
.entrar{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:9999px;border:1px solid var(--field-line);
  background:var(--raised);color:var(--fg);font-weight:600;font-size:14px;text-decoration:none;
  transition:background 160ms cubic-bezier(.23,1,.32,1),transform 90ms cubic-bezier(.23,1,.32,1)}
.entrar:hover{background:var(--quiet)}
.entrar:active{transform:scale(.97)}
main{flex:1}
h1{margin:0;font-weight:300;letter-spacing:-.02em;line-height:1.08;text-wrap:balance}
footer{display:flex;align-items:center;justify-content:center;gap:6px;padding:24px 16px 28px;color:var(--dim);font-size:11px}
footer a{color:inherit;text-underline-offset:3px}
.somi{display:block;height:13px;width:auto;opacity:.75}
@media (max-width:640px){.top{padding:16px 16px 0}.words{display:none}}
@media (prefers-reduced-motion:reduce){.entrar{transition:none}.entrar:active{transform:none}}
`;

/** The public address, for og:url (the same setting and default as server/somi-tools.ts). */
const SITE = (process.env.FREEFIELD_PUBLIC_URL || "https://xl.somi.city").replace(/\/$/, "");

/** The link preview a shared page gets (WhatsApp, Facebook, X), as /herramientas has it: title, description, the
 *  share picture (server/somi-marca.ts, as a large card) and, with `path`, the page's address and its canonical. */
export function ogTags(o: { title: string; description: string; path?: string }): string {
  const image = shareImageTags();
  return `<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="SOMI XL">
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}">${
  o.path ? `<meta property="og:url" content="${esc(SITE + o.path)}">` : ""}${image}
<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">${
  o.path ? `\n<link rel="canonical" href="${esc(SITE + o.path)}">` : ""}`;
}

/** `intro` plays the SOMI XL intro (server/somi-intro.ts) over the page every time it opens: only the home asks for it.
 *  `noindex` keeps a page out of search results (the thank-you page). */
export function shell(o: { title: string; description: string; css: string; body: string; top?: string; script?: string; intro?: boolean; path?: string;
  noindex?: boolean }): string {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">${o.noindex ? `<meta name="robots" content="noindex">` : ""}
${ogTags(o)}
${FAVICON_LINK}${FAVICON ? `<link rel="icon" type="image/svg+xml" href="${FAVICON}">` : ""}
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/mwl5cya.css" media="print" onload="this.media='all'">
${THEME}
<style>${BASE_CSS}${o.css}${o.intro ? INTRO_CSS : ""}</style>
${o.intro ? INTRO_HEAD_SIEMPRE : ""}
</head><body>${o.intro ? INTRO_MARKUP : ""}
<header class="top"><a class="lock" href="/" aria-label="SOMI XL, inicio">${MARK}<span class="words" aria-hidden="true">Somi Extended Library</span></a>${o.top ?? ""}</header>
${o.body}
<footer><span>Hecho por</span>${SOMI}<span aria-hidden="true">·</span><a href="${AVISO.url}">Aviso de privacidad</a></footer>
${o.script ?? ""}
${o.intro ? introScript("body > :not(.intro):not(script)") : ""}
</body></html>`;
}

// ---------------------------------------------------------------------------------------------------------------
// Cotizar and the thank-you

const FORM_CSS = `
.wrap{width:min(560px,100% - 32px);margin:0 auto;padding:40px 0 16px}
.wrap h1{font-size:clamp(32px,4.4vw,48px)}
.lead{margin:12px 0 0;color:var(--dim);font-size:16px;text-wrap:balance}
.panel{margin-top:28px;padding:24px;border-radius:20px;background:var(--raised);box-shadow:inset 0 0 0 1px var(--line),0 8px 24px rgb(var(--shadow) / .06)}
form{display:grid;gap:18px}
.row{display:grid;gap:6px}
label{font-size:13px;font-weight:600}
.opt{font-weight:400;color:var(--dim)}
.hint{margin:0;color:var(--dim);font-size:12.5px}
.aviso{margin:0;color:var(--dim);font-size:12.5px;line-height:1.5;text-wrap:pretty}
.aviso b{font-weight:600;color:var(--fg)}
.aviso a{color:var(--fg);text-underline-offset:3px}
input::placeholder,textarea::placeholder{color:var(--dim);opacity:1}
input,textarea{width:100%;padding:10px 14px;font:inherit;font-size:16px;color:inherit;background:var(--field);border:1px solid var(--field-line);border-radius:14px;outline:none}
input{height:46px}
textarea{min-height:140px;resize:vertical;line-height:1.5}
input:focus-visible,textarea:focus-visible{border-color:var(--dim);outline:2px solid var(--focus);outline-offset:2px}
.chip{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px 10px 16px;border-radius:9999px;background:var(--quiet);font-size:14px}
.chip a{font-size:13px;color:var(--dim);text-underline-offset:3px}
.send{display:flex;align-items:center;justify-content:center;gap:8px;height:50px;border:0;border-radius:9999px;background:var(--primary);color:var(--on-primary);
  font:inherit;font-weight:600;font-size:15px;cursor:pointer;transition:transform 90ms cubic-bezier(.23,1,.32,1),opacity 160ms ease}
.send:hover{opacity:.88}
.send:active{transform:scale(.98)}
.err{margin:0;padding:12px 14px;border-radius:14px;background:var(--quiet);color:var(--focus);font-size:14px}
.pot{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
.back{display:inline-flex;align-items:center;justify-content:center;height:46px;padding:0 22px;margin-top:28px;border-radius:9999px;
  background:var(--primary);color:var(--on-primary);text-decoration:none;font-weight:600}
.done{text-align:center;padding-top:72px}
.done .lead{margin-left:auto;margin-right:auto;max-width:34ch}
.seal{width:72px;height:72px;margin:0 auto 28px;border-radius:9999px;
  background:radial-gradient(70% 70% at 30% 25%,#D9EAE3,transparent 60%),radial-gradient(80% 80% at 80% 80%,#8DDAC7,transparent 65%),#111111;
  box-shadow:0 18px 40px -12px rgb(141 218 199 / .6)}
@media (prefers-reduced-motion:reduce){.send{transition:none}.send:active{transform:none}}
`;

type Plantilla = { nombre: string; medida: boolean };
type FormView = Partial<Form> & { plantillaDe: Plantilla | null; stamp: string; error?: string };

/** How a quote names what it started from: "Plantilla: <nombre>", or for a made-to-order example (grupo "medida")
 *  "Sitio a la medida como <nombre>". The chip on /cotizar and the admin list say the same. */
export function rotuloPlantilla(p: Plantilla, b = (t: string) => t): string {
  return p.medida ? `Sitio a la medida como ${b(p.nombre)}` : `Plantilla: ${b(p.nombre)}`;
}

export function cotizarPage(v: FormView): string {
  const val = (k: keyof Form) => esc(v[k] ?? "");
  const chip = v.plantilla && v.plantillaDe
    ? `<p class="chip"><span>${rotuloPlantilla(v.plantillaDe, (t) => `<b>${esc(t)}</b>`)}</span><a href="/cotizar">Quitar</a></p>` : "";
  return shell({
    title: "Cotizar mi proyecto · SOMI XL", description: "Cuéntanos qué necesitas y te escribimos.", path: "/cotizar",
    css: FORM_CSS,
    body: `<main class="wrap">
<h1>Cotizar mi proyecto</h1>
<p class="lead">Cuéntanos qué necesitas. Te escribimos por el medio que nos dejes.</p>
<div class="panel">
<form method="post" action="/cotizar" novalidate>
${v.error ? `<p class="err" role="alert">${esc(v.error)}</p>` : ""}
${chip}
<input type="hidden" name="plantilla" value="${val("plantilla")}">
<input type="hidden" name="t" value="${esc(v.stamp)}">
<div class="row"><label for="nombre">Nombre</label>
<input id="nombre" name="nombre" autocomplete="name" maxlength="${LIMITES.nombre}" required value="${val("nombre")}"></div>
<div class="row"><label for="contacto">Correo o WhatsApp</label>
<input id="contacto" name="contacto" maxlength="${LIMITES.contacto}" required aria-describedby="contacto-ayuda" placeholder="tu@correo.com o +52 55 1234 5678" value="${val("contacto")}">
<p class="hint" id="contacto-ayuda">Un correo, o un número con su lada para escribirte por WhatsApp.</p></div>
<div class="row"><label for="necesidad">¿Qué necesitas?</label>
<textarea id="necesidad" name="necesidad" maxlength="${LIMITES.necesidad}" required placeholder="Una página para mi despacho, fotos de producto, un video corto…">${val("necesidad")}</textarea></div>
<div class="row"><label for="presupuesto">Presupuesto <span class="opt">(opcional)</span></label>
<input id="presupuesto" name="presupuesto" maxlength="${LIMITES.presupuesto}" placeholder="Lo que tengas en mente" value="${val("presupuesto")}"></div>
<div class="pot" aria-hidden="true"><label for="sitio">No llenes este campo</label><input id="sitio" name="sitio" tabindex="-1" autocomplete="off"></div>
<p class="aviso"><b>Aviso de privacidad simplificado.</b> ${esc(AVISO.responsable)}, con domicilio en ${esc(AVISO.domicilio)}, es responsable de tus datos personales.
Usamos tu nombre, tu correo o número de WhatsApp, lo que nos cuentes de tu proyecto y tu presupuesto, si nos lo das, para responder tu solicitud y darte seguimiento sobre ella.
Para limitar el uso de tus datos o ejercer tus derechos ARCO, escribe a <a href="mailto:${AVISO.correo}">${AVISO.correo}</a>.
Consulta el <a href="${AVISO.url}" target="_blank" rel="noopener">aviso de privacidad integral<span class="sr"> (se abre en otra pestaña)</span></a>.</p>
<button class="send" type="submit">Enviar</button>
</form>
</div>
</main>`,
  });
}

export function graciasPage(): string {
  return shell({
    title: "Gracias · SOMI XL", description: "Recibimos tu solicitud.", noindex: true,
    css: FORM_CSS,
    body: `<main class="wrap done">
<div class="seal" aria-hidden="true"></div>
<h1>Gracias, te escribimos pronto.</h1>
<p class="lead">Recibimos tu solicitud. La leemos con calma y te contestamos por el medio que nos dejaste.</p>
<a class="back" href="/">Volver al inicio</a>
</main>`,
  });
}
