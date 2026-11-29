// SOMI XL's front door: what someone who is not signed in finds at xl.somi.city, and the way to ask for a quote.
//   GET  /                      signed out, with accounts on: "¿Qué te trae por aquí hoy?", five cards on a ring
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
// The chooser is one self-contained page, as the door is: a visitor who is not signed in cannot load the studio's
// files, so its CSS, its script and its marks are all inline. The motion is after "Warp Carousel" (Louis Studios on
// 21st.dev, MIT), the owner's reference: cards on a ring turning in perspective, a wide-lens flare at the edges, a
// soft coloured glow above and below the front card, a glossy sheen. It is our own plain JS and CSS 3D rebuild; no
// code was ported from the original. Under reduced motion, and without JavaScript, it is a plain list of five links.
//
// The quote form keeps the limits of the free tools (server/somi-tools.ts, PR #4): a count per visitor's address and
// a ceiling for everyone per UTC day, a hidden field and a minimum time to fill it. Addresses are never written
// down, here or in the quotes: the count keeps an HMAC of each address under a key replaced every day.
//   XL_COTIZAR_PER_IP    quote requests per address per UTC day (default 5)
//   XL_COTIZAR_PER_DAY   quote requests per UTC day across everyone (default 100)
//   FREEFIELD_PLANTILLAS where catalogo.json lives (default <repo>/plantillas), as server/somi-plantillas.ts reads it
// Requests from other sites never get here: server.ts's foreign() refuses a cross-site POST first.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCookies } from "./guard.ts";
import { authDoor } from "./somi-door.ts";
import { INTRO_CSS, INTRO_HEAD, INTRO_MARKUP, introScript } from "./somi-intro.ts";
import type { Account } from "./somi-auth.ts";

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
  /** the chooser, for server.ts's accounts gate: signed out at / */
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
      html(res, 200, chooserPage());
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
const MARK = asset("xl-icono-midnight.svg").replace(/^<svg\b/, '<svg class="mark" aria-hidden="true"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "").replace(/fill="#1C1C1C"/i, 'fill="currentColor"');
const SOMI = asset("somi-semibold-negro.svg").replace(/^<svg\b/, '<svg class="somi" role="img" aria-label="somi"')
  .replace(/\swidth="\d+"\s+height="\d+"/, "").replace(/fill="#000000"/, 'fill="currentColor"');
const ICON = asset("somi-xl-icon.svg");
const FAVICON = ICON ? `data:image/svg+xml;base64,${Buffer.from(ICON).toString("base64")}` : "";

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Lucide (ISC): layout-template, image, clapperboard, message-square-text, newspaper, chevron-left/right, arrow-up-right.
const svg = (d: string) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  web: svg('<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="9" height="7" x="3" y="14" rx="1"/><rect width="5" height="7" x="16" y="14" rx="1"/>'),
  imagen: svg('<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'),
  video: svg('<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'),
  cotizar: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/>'),
  contenido: svg('<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>'),
  prev: svg('<path d="m15 18-6-6 6-6"/>'),
  next: svg('<path d="m9 18 6-6-6-6"/>'),
  ir: svg('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'),
};

// The five cards, in the owner's order. `art` is each card's own mesh, only from the signature palette, mixed over an
// Ink or Tinto base as SOMI.md asks of artwork; `glow` is the pair that lights the stage above and below it.
export const TARJETAS = [
  { id: "web", titulo: "Páginas web", linea: "Elige una plantilla y la hacemos tuya.", href: "/plantillas", glow: ["#8DDAC7", "#D9EAE3"],
    art: "radial-gradient(120% 80% at 18% 12%,#8DDAC7 0%,transparent 58%),radial-gradient(90% 70% at 92% 34%,#D9EAE3 0%,transparent 55%),"
      + "radial-gradient(110% 90% at 70% 105%,color-mix(in srgb,#8DDAC7 55%,#111111) 0%,transparent 70%),#111111" },
  { id: "imagen", titulo: "Generar imágenes", linea: "Describe una idea y la convertimos en imagen.", href: "/entrar?para=imagen", glow: ["#F7B8D9", "#F9753A"],
    art: "radial-gradient(110% 80% at 80% 10%,#F7B8D9 0%,transparent 55%),radial-gradient(90% 80% at 10% 40%,#F77DA8 0%,transparent 60%),"
      + "radial-gradient(120% 90% at 60% 100%,#F9753A 0%,transparent 65%),#481314" },
  { id: "video", titulo: "Generar videos", linea: "Un clip corto a partir de una foto o de un texto.", href: "/entrar?para=video", glow: ["#F9753A", "#C8371F"],
    art: "radial-gradient(100% 70% at 25% 8%,#F9753A 0%,transparent 55%),radial-gradient(90% 90% at 95% 60%,#C8371F 0%,transparent 60%),"
      + "radial-gradient(120% 80% at 20% 105%,#481314 0%,transparent 70%),#111111" },
  { id: "cotizar", titulo: "Cotizar mi proyecto", linea: "Cuéntanos qué necesitas y te escribimos.", href: "/cotizar", glow: ["#D9EAE3", "#F77DA8"],
    art: "radial-gradient(110% 80% at 85% 15%,#D9EAE3 0%,transparent 55%),radial-gradient(90% 70% at 15% 30%,color-mix(in srgb,#8DDAC7 70%,#111111) 0%,transparent 60%),"
      + "radial-gradient(110% 90% at 50% 110%,#F77DA8 0%,transparent 62%),#111111" },
  { id: "contenido", titulo: "Contenido", linea: "Ideas y guías en somi.city.", href: "https://somi.city", externo: true, glow: ["#F77DA8", "#8DDAC7"],
    art: "radial-gradient(100% 80% at 15% 12%,#F77DA8 0%,transparent 58%),radial-gradient(90% 80% at 90% 50%,#F7B8D9 0%,transparent 55%),"
      + "radial-gradient(110% 80% at 40% 108%,#8DDAC7 0%,transparent 60%),#481314" },
] as const;

// Light by default; dark when the studio's own switch says so (web/js/somi-xl-theme.js, localStorage "somi-xl-theme").
// Set before the first paint, so the page never flashes the other stage.
const THEME = `<script>try{if(localStorage.getItem("somi-xl-theme")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}</script>`;

const BASE_CSS = `
:root{color-scheme:light;--bg:#f7f6f2;--raised:#ffffff;--quiet:#efeee9;--fg:#1c1c1c;--dim:#6b6b6b;--line:#e3e1db;--field:#f7f6f2;
  --field-line:#d9d6ce;--primary:#1c1c1c;--on-primary:#ffffff;--focus:#c8371f;--shadow:28 28 28}
:root[data-theme="dark"]{color-scheme:dark;--bg:#1c1c1c;--raised:#252525;--quiet:#2c2c2c;--fg:#f7f6f2;--dim:#a3a3a3;--line:#343434;
  --field:#1c1c1c;--field-line:#3d3d3d;--primary:#f7f6f2;--on-primary:#1c1c1c;--focus:#f9753a;--shadow:0 0 0}
*{box-sizing:border-box}
/* clip on body too: on a phone, html alone does not stop the ring's side cards from widening the page */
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
.somi{display:block;height:13px;width:auto;opacity:.75}
@media (max-width:640px){.top{padding:16px 16px 0}.words{display:none}}
@media (prefers-reduced-motion:reduce){.entrar{transition:none}.entrar:active{transform:none}}
`;

/** `intro` plays the SOMI XL intro (server/somi-intro.ts) over the page, once per visit: only the home asks for it. */
function shell(o: { title: string; description: string; css: string; body: string; top?: string; script?: string; intro?: boolean }): string {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">
${FAVICON ? `<link rel="icon" type="image/svg+xml" href="${FAVICON}">` : ""}
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/mwl5cya.css" media="print" onload="this.media='all'">
${THEME}
<style>${BASE_CSS}${o.css}${o.intro ? INTRO_CSS : ""}</style>
${o.intro ? INTRO_HEAD : ""}
</head><body>${o.intro ? INTRO_MARKUP : ""}
<header class="top"><a class="lock" href="/" aria-label="SOMI XL, inicio">${MARK}<span class="words" aria-hidden="true">Somi Extended Library</span></a>${o.top ?? ""}</header>
${o.body}
<footer><span>Hecho por</span>${SOMI}</footer>
${o.script ?? ""}
${o.intro ? introScript("body > :not(.intro):not(script)") : ""}
</body></html>`;
}

// ---------------------------------------------------------------------------------------------------------------
// The chooser

const CHOOSER_CSS = `
@property --g1{syntax:"<color>";inherits:true;initial-value:#8ddac7}
@property --g2{syntax:"<color>";inherits:true;initial-value:#d9eae3}
.hero{display:grid;justify-items:center;padding:40px 16px 8px;text-align:center}
.hero h1{font-size:clamp(34px,5.4vw,68px);max-width:16ch}
.hero p{margin:14px 0 0;color:var(--dim);font-size:16px;text-wrap:balance}

/* Without the ring (reduced motion, no JavaScript): five plain links in a list */
.cards{list-style:none;margin:32px auto 0;padding:0 16px;display:grid;gap:10px;width:min(560px,100%)}
.card{position:relative;display:flex;align-items:center;gap:16px;padding:12px 16px 12px 12px;border-radius:20px;background:var(--raised);
  box-shadow:inset 0 0 0 1px var(--line);text-decoration:none;color:var(--fg)}
.art{flex:none;width:56px;height:56px;border-radius:14px;background:var(--art);display:grid;place-items:center;color:#ffffff}
.art .ic{width:22px;height:22px}
.txt{display:grid;gap:2px;min-width:0}
.txt b{font-weight:600;font-size:16px}
.txt span{color:var(--dim);font-size:13.5px}
.go{margin-left:auto;color:var(--dim)}
.sheen,.glow,.flare,.controls,.live{display:none}

/* The ring */
.ring .stage{position:relative;height:clamp(420px,58vh,560px);margin-top:8px;perspective:1200px;perspective-origin:50% 45%;
  touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}
.ring .stage.drag{cursor:grabbing}
.ring .cards{position:absolute;inset:0;margin:0;padding:0;width:auto;display:block;transform-style:preserve-3d}
.ring .cards li{--cw:clamp(232px,24vw,320px);--ch:calc(var(--cw)*1.32);position:absolute;left:50%;top:50%;width:var(--cw);height:var(--ch);
  margin:calc(var(--ch)/-2) 0 0 calc(var(--cw)/-2);will-change:transform,opacity;transform-style:preserve-3d}
.ring .card{height:100%;flex-direction:column;align-items:stretch;justify-content:flex-end;gap:0;padding:22px;border-radius:30px;overflow:hidden;
  background:var(--art);color:#ffffff;-webkit-user-drag:none}
/* the shadow under each card is its own soft ellipse: a box-shadow on a turned card is clipped to its column */
.ring .cards li::before{content:"";position:absolute;left:12%;right:12%;bottom:-26px;height:44px;border-radius:50%;
  background:rgb(17 17 17 / .32);filter:blur(16px);transform:translateZ(-2px);pointer-events:none}
[data-theme="dark"] .ring .cards li::before{background:rgb(0 0 0 / .6)}
.ring .card::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%,rgb(17 17 17 / .55) 100%);pointer-events:none}
.ring .art{position:absolute;top:20px;left:20px;width:44px;height:44px;border-radius:9999px;background:rgb(255 255 255 / .16);
  box-shadow:inset 0 0 0 1px rgb(255 255 255 / .28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.ring .art .ic{width:20px;height:20px}
.ring .txt{position:relative;gap:6px}
.ring .txt b{font-weight:300;font-size:clamp(24px,2.3vw,30px);letter-spacing:-.02em;line-height:1.1}
.ring .txt span{color:rgb(255 255 255 / .82);font-size:14px;line-height:1.4}
.ring .go{position:absolute;right:20px;top:20px;display:grid;place-items:center;width:44px;height:44px;border-radius:9999px;background:#ffffff;color:#1c1c1c;
  opacity:var(--front,0);transform:scale(calc(.7 + .3 * var(--front,0)))}
/* the glossy sheen: a soft band of light that slides across as the card turns */
.ring .sheen{display:block;position:absolute;inset:-20%;pointer-events:none;mix-blend-mode:soft-light;
  background:linear-gradient(105deg,transparent 30%,rgb(255 255 255 / .55) 46%,rgb(255 255 255 / .12) 54%,transparent 66%);
  transform:translateX(var(--sheen,0%))}
.ring .card::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  box-shadow:inset 0 1px 0 rgb(255 255 255 / .35),inset 0 0 0 1px rgb(255 255 255 / .12)}
/* the coloured light above and below the front card */
.ring .glow{display:block;position:absolute;left:50%;top:50%;width:min(720px,110vw);height:clamp(520px,80vh,760px);transform:translate(-50%,-50%);
  pointer-events:none;filter:blur(56px);opacity:.9;transition:--g1 700ms ease,--g2 700ms ease;
  background:radial-gradient(38% 20% at 50% 12%,var(--g1),transparent 72%),radial-gradient(42% 20% at 50% 90%,var(--g2),transparent 72%)}
[data-theme="dark"] .ring .glow{opacity:.5}
/* the wide-lens flare at both edges, brighter while the ring turns */
.ring .flare{display:block;position:absolute;top:0;bottom:0;width:28%;pointer-events:none;opacity:var(--flare,.35);mix-blend-mode:screen}
.ring .flare.l{left:0;background:radial-gradient(60% 6% at 0% 50%,rgb(255 255 255 / .9),transparent 70%),
  radial-gradient(70% 55% at -10% 50%,color-mix(in srgb,var(--g1) 70%,transparent),transparent 70%)}
.ring .flare.r{right:0;background:radial-gradient(60% 6% at 100% 50%,rgb(255 255 255 / .9),transparent 70%),
  radial-gradient(70% 55% at 110% 50%,color-mix(in srgb,var(--g2) 70%,transparent),transparent 70%)}
:root:not([data-theme="dark"]) .ring .flare{mix-blend-mode:normal;opacity:calc(var(--flare,.35) * .8)}
.ring .controls{display:flex;align-items:center;justify-content:center;gap:12px;margin:4px 0 8px}
.ctl{display:grid;place-items:center;width:48px;height:48px;border:1px solid var(--field-line);border-radius:9999px;background:var(--raised);color:var(--fg);
  cursor:pointer;transition:background 160ms cubic-bezier(.23,1,.32,1),transform 90ms cubic-bezier(.23,1,.32,1)}
.ctl:hover{background:var(--quiet)}
.ctl:active{transform:scale(.94)}
.ring .live{display:block}
.ring .now{min-width:12ch;text-align:center;font-size:14px;color:var(--dim)}
@media (max-width:640px){
  .hero{padding-top:28px}
  .ring .stage{height:440px;perspective:900px}
  .ring .cards li{--cw:min(236px,64vw)}
}
@media (prefers-reduced-motion:reduce){.ctl{transition:none}}
`;

const CHOOSER_SCRIPT = `<script>(function(){
// A studio tab whose session ended reloads here with its #/ route: that visitor wants the sign-in, not the chooser.
var h=location.hash;if(/^#\\/./.test(h)){location.replace("/entrar"+(/^#\\/app\\/create-image/.test(h)?"?para=imagen":/^#\\/app\\/h3-video/.test(h)?"?para=video":""));return}
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var root=document.documentElement;root.classList.add("ring");
var stage=document.querySelector(".stage"),items=[].slice.call(stage.querySelectorAll(".cards li")),links=items.map(function(li){return li.querySelector("a")}),
N=items.length,pos=0,target=0,vel=0,raf=0,last=0,front=-1,spread=300,drag=null,moved=false,
now=document.querySelector(".now"),flares=[].slice.call(stage.querySelectorAll(".flare"));
function wrap(r){r=((r%N)+N)%N;return r>N/2?r-N:r}
// spread: how far the next card sits from the front one, in px; one card further along the ring is one spread of drag
function measure(){var w=stage.clientWidth,cw=items[0].offsetWidth;spread=cw*(w<640?.98:1.1)}
function place(){
  for(var i=0;i<N;i++){var r=wrap(i-pos),a=r*.58,ar=Math.abs(r),li=items[i].style,R=spread/Math.sin(.58);
    // a ring seen from outside: each card at its angle, pushed back and turned away as it goes round. The wide lens:
    // the sides stretch a little sideways instead of only shrinking, as a short focal length draws a frame's edge.
    var x=Math.sin(a)*R,z=(Math.cos(a)-1)*R*1.05,ry=a*40,warp=1+.14*Math.min(1,ar);
    li.transform="translate3d("+x.toFixed(1)+"px,0,"+z.toFixed(1)+"px) rotateY("+ry.toFixed(2)+"deg) scaleX("+warp.toFixed(3)+")";
    li.opacity=String(Math.max(0,1-Math.max(0,ar-1)*.62).toFixed(3));li.zIndex=String(100-Math.round(ar*10));
    li.setProperty("--front",String(Math.max(0,1-ar*2.2).toFixed(3)));li.setProperty("--sheen",(r*-46).toFixed(1)+"%");
    items[i].querySelector("a").style.filter=ar>.5?"brightness("+(1-Math.min(.35,(ar-.5)*.3)).toFixed(3)+")":""}
  var f=Math.min(1,Math.abs(vel)*.9);flares.forEach(function(e){e.style.setProperty("--flare",(.32+.68*f).toFixed(3))});
  var k=((Math.round(target)%N)+N)%N;if(k!==front){front=k;var c=items[k].dataset;root.style.setProperty("--g1",c.g1);root.style.setProperty("--g2",c.g2);
    now.textContent=links[k].querySelector("b").textContent}}
function tick(t){var dt=last?Math.min((t-last)/1000,.05):.016;last=t;
  if(!drag){var k=90,c=2*Math.sqrt(k)*.92;vel+=(k*(target-pos)-c*vel)*dt;pos+=vel*dt}
  place();
  if(drag||Math.abs(target-pos)>.0005||Math.abs(vel)>.0005)raf=requestAnimationFrame(tick);else{pos=target;vel=0;place();raf=0;last=0}}
function kick(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}
function go(i){target+=wrap(i-target);kick()}
function step(d,focus){target=Math.round(target)+d;kick();if(focus)links[((Math.round(target)%N)+N)%N].focus({preventScroll:true})}
document.querySelector(".prev").addEventListener("click",function(){step(-1)});
document.querySelector(".next").addEventListener("click",function(){step(1)});
links.forEach(function(l,i){
  l.addEventListener("click",function(e){if(moved){e.preventDefault();return}if(Math.abs(wrap(i-target))>.5){e.preventDefault();go(i)}});
  l.addEventListener("focus",function(){if(Math.abs(wrap(i-target))>.5)go(i)});
  l.setAttribute("draggable","false")});
stage.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();step(1,true)}else if(e.key==="ArrowLeft"){e.preventDefault();step(-1,true)}});
stage.addEventListener("pointerdown",function(e){if(e.button!==0)return;drag={x:e.clientX,p:pos,t:performance.now(),lx:e.clientX};moved=false;vel=0;kick()});
window.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-drag.x;if(!moved&&Math.abs(dx)>6){moved=true;stage.classList.add("drag");
  try{stage.setPointerCapture(e.pointerId)}catch(_){}}
  if(moved){var t=performance.now(),np=drag.p-dx/spread;vel=(np-pos)/Math.max(.008,(t-drag.t)/1000);drag.t=t;pos=np;target=pos}});
function end(){if(!drag)return;drag=null;stage.classList.remove("drag");if(moved){target=Math.round(pos+Math.max(-1.5,Math.min(1.5,vel*.18)));kick();
  setTimeout(function(){moved=false},0)}}
window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
addEventListener("resize",function(){measure();place()});
measure();place();
})();</script>`;

export function chooserPage(): string {
  const cards = TARJETAS.map((c) => {
    const ext = "externo" in c && c.externo;
    return `<li data-g1="${c.glow[0]}" data-g2="${c.glow[1]}"><a class="card" href="${c.href}" style="--art:${c.art}"${ext ? ' rel="noopener"' : ""}>`
      + `<span class="sheen" aria-hidden="true"></span><span class="art" aria-hidden="true">${IC[c.id]}</span>`
      + `<span class="txt"><b>${c.titulo}</b><span>${c.linea}</span>${ext ? '<span class="sr"> (sitio externo, somi.city)</span>' : ""}</span>`
      + `<span class="go" aria-hidden="true">${IC.ir}</span></a></li>`;
  }).join("");
  return shell({
    title: "SOMI XL", description: "Páginas web, imágenes y video con IA, y tu proyecto cotizado. Elige por dónde empezar.",
    css: CHOOSER_CSS,
    intro: true,
    top: `<a class="entrar" href="/entrar">Entrar</a>`,
    body: `<main>
<section class="hero"><h1>¿Qué te trae por aquí hoy?</h1><p>Elige por dónde empezar.</p></section>
<section class="stage" aria-roledescription="carrusel" aria-label="Opciones">
<div class="glow" aria-hidden="true"></div>
<ul class="cards" aria-label="Opciones">${cards}</ul>
<div class="flare l" aria-hidden="true"></div><div class="flare r" aria-hidden="true"></div>
</section>
<div class="controls"><button class="ctl prev" type="button" aria-label="Opción anterior">${IC.prev}</button>
<span class="now live" aria-live="polite"></span>
<button class="ctl next" type="button" aria-label="Opción siguiente">${IC.next}</button></div>
</main>`,
    script: CHOOSER_SCRIPT,
  });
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
    title: "Cotizar mi proyecto · SOMI XL", description: "Cuéntanos qué necesitas y te escribimos.",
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
<button class="send" type="submit">Enviar</button>
</form>
</div>
</main>`,
  });
}

export function graciasPage(): string {
  return shell({
    title: "Gracias · SOMI XL", description: "Recibimos tu solicitud.",
    css: FORM_CSS,
    body: `<main class="wrap done">
<div class="seal" aria-hidden="true"></div>
<h1>Gracias, te escribimos pronto.</h1>
<p class="lead">Recibimos tu solicitud. La leemos con calma y te contestamos por el medio que nos dejaste.</p>
<a class="back" href="/">Volver al inicio</a>
</main>`,
  });
}
