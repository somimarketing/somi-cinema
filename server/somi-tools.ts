// SOMI XL's free tools: three public pages that need no sign-in, while the rest of the studio needs an account.
//   GET  /herramientas                          the three tools
//   GET  /herramientas/quitar-fondo             remove-bg  (BiRefNet, MIT)
//   GET  /herramientas/mejorar-foto             upscale at 2×: SeedVR2 restores detail (Apache-2.0)
//   GET  /herramientas/ampliar-imagen           upscale at 2× or 4× (Apache-2.0)
//   GET  /herramientas/api/reto                 a bot check to solve, and how many free runs this visitor has left
//   POST /herramientas/api/<tool>               multipart: imagen, escala (ampliar only), reto, nonce → 202 { id, left }
//   GET  /herramientas/api/resultado/:id        how the run goes
//   GET  /herramientas/api/resultado/:id/files/:file   its input and output
//   GET  /robots.txt, /sitemap.xml              so search engines find the pages, and only the pages. With the front
//                                               door on (FreeDeps.frontDoor) that is also /, /plantillas and /cotizar;
//                                               the previews under /plantillas/<slug>/ answer noindex themselves
//                                               (server/somi-plantillas.ts), so they may be crawled but not listed
//
// Only apps whose every model, lite copies included, is Apache-2.0 or MIT can back a tool: docs/somi/licences.md
// calls those OPEN, the only status safe for anyone's work. The check runs at start-up, so a manifest that changes
// its licence switches the tool off instead of shipping it.
//
// Limits, all read from the environment:
//   FREEFIELD_FREE_PER_IP    runs per visitor's address per UTC day (default 3)
//   FREEFIELD_FREE_PER_DAY   free runs per UTC day across everyone (default 60): the GPU bill's ceiling
//   FREEFIELD_FREE_TOOLS=0   no free tools at all (the pages answer 404)
//   FREEFIELD_SIGNUP_URL     where "Crea tu cuenta" goes (default /, the account door: Google or an email link creates one)
//   FREEFIELD_PUBLIC_URL     the address in canonical links and the sitemap (default https://xl.somi.city)
// The studio's own FREEFIELD_MAX_ACTIVE still applies: a free run never takes a slot a client needs.
//
// The bot check is a proof of work, built here rather than bought: no third-party script, no cookie banner, no
// account with a captcha vendor. The server signs a random salt; the browser finds a number whose SHA-256 with it
// starts with enough zero bits (about a second of work), and each answer is good once. A script can still do the work,
// so the per-address count and the daily ceiling are the real limits; the check makes every attempt cost something,
// and a hidden field and a minimum time turn away the form-fillers that do not run JavaScript at all.
//
// Addresses are never written down. The count keeps an HMAC of each address under a key that is replaced every day,
// so yesterday's file cannot be matched to anyone. IPv6 is counted by its /64, which is what one home gets.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { isIP } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { App } from "./registry.ts";
import type { FileValue, Values } from "./runner.ts";
import type { Variant } from "./variants.ts";

// ---------------------------------------------------------------------------------------------------------------
// The tools

export type Tool = {
  slug: string;
  app: string;
  /** values the visitor does not choose */
  fixed: Record<string, unknown>;
  /** the scale chips, on the one tool that offers them */
  scales?: number[];
  title: string;
  description: string;
  h1: string;
  lead: string;
  steps: [string, string, string];
  /** the file name the result downloads as, without extension */
  download: string;
  /** the model behind it, as the credit line names it */
  model: string;
  checker?: boolean;
};

export const TOOLS: Tool[] = [
  {
    slug: "quitar-fondo",
    app: "remove-bg",
    fixed: {},
    title: "Quitar fondo de una imagen gratis y en segundos | SOMI XL",
    description: "Sube una foto y quítale el fondo gratis, sin registrarte. Recorte limpio con IA y PNG transparente listo para tu tienda, tus redes o tu diseño.",
    h1: "Quita el fondo de una imagen",
    lead: "Sube una foto y te regresamos el sujeto recortado, en PNG con fondo transparente.",
    steps: ["Sube una foto en JPG, PNG o WebP.", "La IA separa al sujeto del fondo.", "Descarga el PNG transparente."],
    download: "sin-fondo",
    model: "BiRefNet, licencia MIT",
    checker: true,
  },
  {
    slug: "mejorar-foto",
    app: "upscale",
    fixed: { scale: 2 },
    title: "Mejorar la calidad de una foto gratis con IA | SOMI XL",
    description: "Mejora una foto borrosa o con poco detalle gratis y sin registro. La IA restaura texturas, bordes y nitidez, y te la regresa al doble de resolución.",
    h1: "Mejora la calidad de una foto",
    lead: "La IA recupera detalle, bordes y textura en fotos suaves o comprimidas, y te la entrega al doble de tamaño.",
    steps: ["Sube la foto que quieres mejorar.", "SeedVR2 restaura el detalle que se perdió.", "Descarga la foto mejorada."],
    download: "foto-mejorada",
    model: "SeedVR2 de ByteDance Seed, licencia Apache-2.0",
  },
  {
    slug: "ampliar-imagen",
    app: "upscale",
    fixed: {},
    scales: [2, 4],
    title: "Ampliar una imagen sin perder calidad, gratis | SOMI XL",
    description: "Amplía una imagen 2× o 4× sin que se pixele, gratis y sin crear cuenta. La IA genera el detalle nuevo para que la foto se vea nítida en grande.",
    h1: "Amplía una imagen sin perder calidad",
    lead: "Hazla dos o cuatro veces más grande. La IA dibuja el detalle que falta en vez de estirar los píxeles.",
    steps: ["Sube tu imagen y elige 2× o 4×.", "La IA la amplía y crea el detalle nuevo.", "Descarga la imagen en alta resolución."],
    download: "imagen-ampliada",
    model: "SeedVR2 de ByteDance Seed, licencia Apache-2.0",
  },
];

const INDEX = {
  title: "Herramientas gratis de imagen con IA, sin registro | SOMI XL",
  description: "Quita el fondo, mejora la calidad o amplía una imagen gratis con IA. Sin crear cuenta: tres imágenes al día, con modelos de licencia abierta.",
};

const OPEN = new Set(["apache-2.0", "mit"]);

/** Why an app may not back a free tool, or null when every model it can load is Apache-2.0 or MIT. */
export function notOpen(app: Pick<App, "models"> | undefined): string | null {
  if (!app) return "the app is not in the catalog";
  for (const m of app.models) {
    for (const [what, licence] of [[m.file, m.license], ...(m.lite ? [[m.lite.file, m.lite.license ?? m.license]] : [])]) {
      if (!licence || !OPEN.has(licence.toLowerCase())) return `${what} is ${licence ?? "unlicensed"}, not Apache-2.0 or MIT`;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// Who is asking, and how many runs they have left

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

export class FreeQuota {
  readonly perIp: number;
  readonly perDay: number;
  private readonly file?: string;
  private readonly now: () => Date;
  private state: QuotaState;

  constructor(opts: { perIp?: number; perDay?: number; file?: string; now?: () => Date } = {}) {
    this.perIp = opts.perIp ?? 3;
    this.perDay = opts.perDay ?? 60;
    this.file = opts.file;
    this.now = opts.now ?? (() => new Date());
    this.state = this.load();
  }

  /** How many runs this address has left today, after the ceiling for everyone. */
  left(address: string): number {
    this.roll();
    const mine = this.perIp - (this.state.ips[this.hash(address)] ?? 0);
    return Math.max(0, Math.min(mine, this.perDay - this.state.total));
  }

  /** Why this address may not run now, or null. */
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
// The bot check

export class Challenges {
  readonly bits: number;
  private readonly key = randomBytes(32);
  private readonly used = new Map<string, number>();
  private readonly now: () => number;
  private readonly minMs: number;
  private readonly ttlMs: number;

  constructor(opts: { bits?: number; now?: () => number; minMs?: number; ttlMs?: number } = {}) {
    this.bits = opts.bits ?? 16;
    this.now = opts.now ?? Date.now;
    this.minMs = opts.minMs ?? 1500;
    this.ttlMs = opts.ttlMs ?? 10 * 60 * 1000;
  }

  /** A signed challenge: `salt` to hash with a number, `bits` zero bits to find. */
  issue(): { reto: string; salt: string; bits: number } {
    const salt = randomBytes(12).toString("hex");
    const body = Buffer.from(JSON.stringify({ s: salt, i: this.now(), b: this.bits })).toString("base64url");
    return { reto: `${body}.${this.sign(body)}`, salt, bits: this.bits };
  }

  /** Why the answer is not accepted, or null. A good answer is spent. */
  check(reto: unknown, nonce: unknown): string | null {
    if (typeof reto !== "string" || typeof nonce !== "string" || !/^\d{1,12}$/.test(nonce)) return "missing";
    const [body, sig] = reto.split(".");
    if (!body || !sig || !same(sig, this.sign(body))) return "forged";
    let p: { s?: unknown; i?: unknown; b?: unknown };
    try { p = JSON.parse(Buffer.from(body, "base64url").toString("utf-8")); } catch { return "forged"; }
    if (typeof p.s !== "string" || typeof p.i !== "number" || typeof p.b !== "number") return "forged";
    const age = this.now() - p.i;
    if (age > this.ttlMs) return "expired";
    if (age < this.minMs) return "too fast";
    this.prune();
    if (this.used.has(p.s)) return "used";
    if (zeroBits(createHash("sha256").update(`${p.s}:${nonce}`).digest()) < p.b) return "wrong";
    this.used.set(p.s, p.i + this.ttlMs);
    return null;
  }

  private sign(body: string): string {
    return createHmac("sha256", this.key).update(body).digest("base64url");
  }

  private prune(): void {
    const now = this.now();
    for (const [s, until] of this.used) if (until < now) this.used.delete(s);
  }
}

export function zeroBits(digest: Uint8Array): number {
  let n = 0;
  for (const byte of digest) {
    if (byte === 0) { n += 8; continue; }
    return n + Math.clz32(byte) - 24;
  }
  return n;
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------------------------------------------------------------------------------------------------------------
// The handler

type RunView = {
  id: string; status: string;
  inputs: { file: string; type: string }[];
  outputs: { file: string; type: string }[];
  progress: { value: number } | null;
  queue: number | null;
  error: { message: string } | null;
};

export type FreeDeps = {
  apps: Map<string, App>;
  /** the version of the app this backend can run now, or null when it has the files of neither */
  pick: (app: App) => Promise<Variant | null>;
  /** why the GPU cannot take another run now (the studio's own limits), or null */
  busy: () => string | null;
  start: (app: App, values: Values, owner: string, variant: Variant) => { id: string };
  resolve: (app: App, values: Values) => Values;
  get: (id: string, owner: string) => RunView | null;
  file: (id: string, name: string, owner: string) => string | null;
  sendFile: (req: IncomingMessage, res: ServerResponse, file: string, cache?: string) => void;
  outDir: string;
  /** false only where nothing sits in front of the server (local: X-Forwarded-For would be the visitor's own say) */
  trustForwarded: boolean;
  /** may cookies be Secure on this request (not on plain http to a bare IP) */
  secure: (req: IncomingMessage) => boolean;
  /** the public front door is on (server/somi-puerta.ts): /, /plantillas and /cotizar may be indexed too */
  frontDoor?: boolean;
  env?: NodeJS.ProcessEnv;
};

/** What search engines may crawl: the free tools, and with the front door its pages, the favicon and the share picture.
 *  `Allow: /$` is the home alone (Google and Bing read `$` as the end of the address). */
export function robotsTxt(site: string, frontDoor: boolean): string {
  const allow = frontDoor
    ? ["/$", "/plantillas", "/cotizar", "/herramientas", "/favicon.ico", "/apple-touch-icon.png", "/brand/xl-compartir.png"]
    : ["/herramientas"];
  return `User-agent: *\n${allow.map((a) => `Allow: ${a}\n`).join("")}Disallow: /\n\nSitemap: ${site}/sitemap.xml\n`;
}

const OWNER = "ff_free";
const OWNER_ID = /^[0-9a-f]{32}$/;
const MAX_BYTES = 10 * 1e6;
const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

class Refusal extends Error {
  readonly status: number;
  readonly extra: Record<string, unknown>;
  constructor(status: number, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function freeTools(deps: FreeDeps) {
  const env = deps.env ?? process.env;
  const num = (v: string | undefined, d: number) => (v && /^\d+$/.test(v) ? Number(v) : d);
  const enabled = env.FREEFIELD_FREE_TOOLS !== "0";
  const site = (env.FREEFIELD_PUBLIC_URL || "https://xl.somi.city").replace(/\/$/, "");
  const signup = env.FREEFIELD_SIGNUP_URL || "/";
  const quota = new FreeQuota({ perIp: num(env.FREEFIELD_FREE_PER_IP, 3), perDay: num(env.FREEFIELD_FREE_PER_DAY, 60),
    file: join(deps.outDir, "free-tools.json") });
  const challenges = new Challenges();
  // a tool whose app is missing, or is not open throughout, is left out: never shipped on a licence nobody checked
  const tools = TOOLS.filter((t) => {
    const why = notOpen(deps.apps.get(t.app));
    if (why) console.error(`[herramientas] ${t.slug} is off: ${why}`);
    return !why;
  });
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const pages = new Map<string, string>([["", indexPage(tools, site)],
    ...tools.map((t) => [t.slug, toolPage(t, tools, site, signup, quota.perIp)] as [string, string])]);

  const sendJson = (res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) => {
    res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
    res.end(JSON.stringify(body));
  };
  const sendText = (res: ServerResponse, type: string, body: string, cache = "public, max-age=300") => {
    res.writeHead(200, { "content-type": type, "cache-control": cache });
    res.end(body);
  };
  const owner = (req: IncomingMessage) => {
    const got = cookie(req.headers.cookie, OWNER);
    return got && OWNER_ID.test(got) ? got : null;
  };

  async function run(req: IncomingMessage, res: ServerResponse, tool: Tool) {
    const app = deps.apps.get(tool.app)!;
    const form = await readForm(req);
    if (form.get("sitio_web")) throw new Refusal(403, "No pudimos comprobar que eres una persona. Recarga la página.");
    const failed = challenges.check(form.get("reto"), form.get("nonce"));
    if (failed) throw new Refusal(403, "No pudimos comprobar que eres una persona. Recarga la página e inténtalo de nuevo.", { reto: failed });
    const image = form.get("imagen");
    if (!image || typeof image === "string") throw new Refusal(400, "Elige una imagen primero.");
    if (!IMAGE_TYPES.has(image.type)) throw new Refusal(400, "Sube la imagen en JPG, PNG o WebP.");
    if (image.size > MAX_BYTES) throw new Refusal(400, "La imagen pesa más de 10 MB. Prueba con una más ligera.");
    const values: Values = { ...tool.fixed };
    if (tool.scales) {
      const scale = Number(form.get("escala") ?? tool.scales[0]);
      if (!tool.scales.includes(scale)) throw new Refusal(400, "Elige 2× o 4×.");
      values.scale = scale;
    }
    const file: FileValue = { bytes: new Uint8Array(await image.arrayBuffer()), name: image.name || "imagen", type: image.type };
    values.image = file;
    const variant = await deps.pick(app);
    // from here to record() nothing awaits, so two requests at once cannot both take the last run
    const address = clientAddress(req, deps.trustForwarded);
    const over = quota.refuse(address);
    if (over === "visitor") throw new Refusal(429, `Ya usaste tus ${quota.perIp} imágenes gratis de hoy.`, { left: 0, invite: true });
    if (over === "everyone") throw new Refusal(429, "Las imágenes gratis de hoy ya se terminaron para todos.", { left: 0, invite: true });
    if (!variant) throw new Refusal(503, "Esta herramienta no está disponible en este momento. Vuelve a intentarlo más tarde.");
    if (deps.busy()) throw new Refusal(503, "El estudio está ocupado en este momento. Intenta de nuevo en un minuto.");
    let resolved: Values;
    try { resolved = deps.resolve(app, values); } catch (e) { throw new Refusal(400, `No pudimos leer la imagen: ${(e as Error).message}`); }
    let id = owner(req);
    const headers: Record<string, string> = {};
    if (!id) {
      id = randomBytes(16).toString("hex");
      headers["set-cookie"] = `${OWNER}=${id}; Path=/herramientas; HttpOnly; ${deps.secure(req) ? "Secure; " : ""}SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;
    }
    const view = deps.start(app, resolved, `free:${id}`, variant);
    quota.record(address);
    return sendJson(res, 202, { id: view.id, left: quota.left(address) }, headers);
  }

  /** Answers the request and returns true when it is one of ours; false leaves it to the studio. */
  return async function handle(req: IncomingMessage, res: ServerResponse, parts: string[]): Promise<boolean> {
    if (!enabled) return false;
    const method = (req.method ?? "GET").toUpperCase();
    const read = method === "GET" || method === "HEAD";
    if (parts.length === 1 && parts[0] === "robots.txt" && read) {
      sendText(res, "text/plain; charset=utf-8", robotsTxt(site, Boolean(deps.frontDoor)));
      return true;
    }
    if (parts.length === 1 && parts[0] === "sitemap.xml" && read) {
      const paths = [...(deps.frontDoor ? ["/", "/plantillas", "/cotizar"] : []),
        "/herramientas", ...tools.map((t) => `/herramientas/${t.slug}`)];
      const urls = paths.map((p) => `  <url><loc>${site}${p}</loc></url>`);
      sendText(res, "application/xml; charset=utf-8",
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
      return true;
    }
    if (parts[0] !== "herramientas") return false;
    try {
      if (parts[1] !== "api") {
        const page = parts.length <= 2 ? pages.get(parts[1] ?? "") : undefined;
        if (!page || !read) return sendJson(res, 404, { error: "not found" }), true;
        sendText(res, "text/html; charset=utf-8", page);
        return true;
      }
      const [, , what, id, sub, name] = parts;
      if (what === "reto" && read && parts.length === 3) {
        sendJson(res, 200, { ...challenges.issue(), left: quota.left(clientAddress(req, deps.trustForwarded)), limit: quota.perIp });
        return true;
      }
      if (what === "resultado" && read && id) {
        const me = owner(req);
        if (!me) return sendJson(res, 404, { error: "No encontramos esta imagen." }), true;
        if (sub === "files" && name && parts.length === 6) {
          const file = deps.file(id, name, `free:${me}`);
          if (!file) return sendJson(res, 404, { error: "No encontramos esta imagen." }), true;
          deps.sendFile(req, res, file, "private, max-age=86400");
          return true;
        }
        const v = parts.length === 4 ? deps.get(id, `free:${me}`) : null;
        if (!v) return sendJson(res, 404, { error: "No encontramos esta imagen." }), true;
        const url = (f: string) => `/herramientas/api/resultado/${v.id}/files/${f}`;
        sendJson(res, 200, {
          id: v.id, status: v.status, queue: v.queue, progress: v.progress ? v.progress.value : null,
          input: v.inputs[0] ? url(v.inputs[0].file) : null,
          output: v.outputs.find((o) => o.type === "image") ? url(v.outputs.find((o) => o.type === "image")!.file) : null,
          // the studio's reason is technical and in English: the visitor gets a sentence they can act on
          error: v.error ? "No pudimos procesar esta imagen. Prueba con otra o inténtalo más tarde." : null,
        });
        return true;
      }
      const tool = bySlug.get(what);
      if (tool && method === "POST" && parts.length === 3) {
        await run(req, res, tool);
        return true;
      }
      sendJson(res, 404, { error: "not found" });
      return true;
    } catch (e) {
      if (e instanceof Refusal) sendJson(res, e.status, { error: e.message, ...e.extra });
      else {
        console.error("[herramientas]", e);
        sendJson(res, 500, { error: "Algo falló de nuestro lado. Inténtalo de nuevo en un momento." });
      }
      return true;
    }
  };
}

async function readForm(req: IncomingMessage): Promise<FormData> {
  const type = String(req.headers["content-type"] ?? "");
  if (!type.startsWith("multipart/form-data")) throw new Refusal(400, "Elige una imagen primero.");
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const c of req) {
    size += (c as Buffer).byteLength;
    if (size > MAX_BYTES + 64 * 1024) throw new Refusal(413, "La imagen pesa más de 10 MB. Prueba con una más ligera.");
    chunks.push(c as Buffer);
  }
  try {
    return await new Request("http://local/", { method: "POST", headers: { "content-type": type }, body: Buffer.concat(chunks) }).formData();
  } catch {
    throw new Refusal(400, "No pudimos leer el formulario. Recarga la página.");
  }
}

function cookie(header: string | undefined, name: string): string | undefined {
  for (const part of (header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

// ---------------------------------------------------------------------------------------------------------------
// The pages. Plain HTML and CSS, like the door (server/somi-door.ts), after the Somi UI Design System: Canvas page,
// white cards, Midnight for the one filled action, a Chiltepín focus ring, Segoe UI, Light headlines, Spanish.
// The artwork is inlined because /brand sits behind the passcode, and these pages do not.

const BRAND = join(dirname(fileURLToPath(import.meta.url)), "..", "web", "brand");
const asset = (name: string) => { try { return readFileSync(join(BRAND, name), "utf8"); } catch { return ""; } };
const MARK = asset("xl-icono-midnight.svg")
  .replace(/^<svg\b/, '<svg class="mark" role="img" aria-label="SOMI XL"').replace(/\swidth="\d+"\s+height="\d+"/, "");
const SOMI = asset("somi-semibold-negro.svg")
  .replace(/^<svg\b/, '<svg class="somi" role="img" aria-label="somi"').replace(/\swidth="\d+"\s+height="\d+"/, "");
const ICON = asset("somi-xl-icon.svg");
const FAVICON = ICON ? `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(ICON).toString("base64")}">` : "";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#f7f6f2;color:#1c1c1c;font:15px/1.55 "segoe-ui","Segoe UI Variable Text","Segoe UI",system-ui,-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased}
a{color:inherit}
:focus-visible{outline:2px solid #c8371f;outline-offset:2px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:1040px;margin:0 auto;padding:20px 24px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:600;font-size:14px}
.mark{display:block;width:30px;height:auto}
.enter{font-size:13px;font-weight:600;text-decoration:none;padding:8px 14px;border-radius:8px;box-shadow:inset 0 0 0 1px #d9d6ce}
.enter:hover{background:#efeee9}
main{max-width:1040px;margin:0 auto;padding:24px 24px 64px}
h1{margin:24px 0 8px;font-size:clamp(32px,5vw,52px);line-height:1.08;font-weight:300;letter-spacing:-.02em;max-width:18ch}
.lead{margin:0 0 32px;max-width:56ch;color:#4d4d4d;font-size:17px}
h2{margin:0 0 12px;font-size:20px;font-weight:300;letter-spacing:-.01em}
.card{background:#fff;border:1px solid #e3e1db;border-radius:20px;padding:24px;box-shadow:0 8px 24px 0 rgb(28 28 28 / .06)}
.drop{display:grid;place-items:center;align-content:center;gap:8px;min-height:220px;padding:24px;text-align:center;border:1.5px dashed #c9c5bb;border-radius:14px;
  background:#f7f6f2;cursor:pointer;transition:background 160ms cubic-bezier(.23,1,.32,1),border-color 160ms cubic-bezier(.23,1,.32,1)}
.drop:hover,.drop.over{background:#efeee9;border-color:#6b6b6b}
.drop strong{font-weight:600}
.drop small{color:#6b6b6b}
.drop input{position:absolute;width:1px;height:1px;opacity:0}
.drop img{max-width:100%;max-height:320px;border-radius:8px}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:20px}
.chips{display:flex;gap:8px;border:0;margin:0;padding:0}
.chips legend{float:left;margin-right:8px;font-size:13px;font-weight:600;line-height:36px}
.chips label{display:grid;place-items:center;min-width:52px;height:36px;padding:0 12px;border-radius:999px;font-weight:600;font-size:14px;
  box-shadow:inset 0 0 0 1px #d9d6ce;cursor:pointer}
.chips input{position:absolute;opacity:0}
.chips input:checked+span{color:#fff}
.chips label:has(input:checked){background:#1c1c1c;color:#fff;box-shadow:none}
.chips label:has(input:focus-visible){outline:2px solid #c8371f;outline-offset:2px}
.go{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 22px;border:0;border-radius:8px;background:#1c1c1c;color:#fff;
  font:inherit;font-weight:600;cursor:pointer;transition:transform 90ms cubic-bezier(.23,1,.32,1),background 160ms cubic-bezier(.23,1,.32,1);text-decoration:none}
.go:hover{background:#333}
.go:active{transform:scale(.97)}
.go[disabled]{background:#a3a3a3;cursor:not-allowed;transform:none}
.quiet{display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:8px;font-weight:600;text-decoration:none;box-shadow:inset 0 0 0 1px #d9d6ce;
  background:transparent;border:0;font:inherit;cursor:pointer}
.quiet:hover{background:#efeee9}
.left{margin-left:auto;color:#6b6b6b;font-size:13px}
.status{margin:16px 0 0;min-height:1.5em;color:#4d4d4d;font-size:14px}
.status.bad{color:#c8371f}
.bar{height:4px;margin-top:8px;border-radius:2px;background:#efeee9;overflow:hidden}
.bar i{display:block;height:100%;width:0;background:#1c1c1c;transition:width 400ms cubic-bezier(.23,1,.32,1)}
.result{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:20px}
.result figure{margin:0}
.result figcaption{margin-bottom:8px;font-size:13px;font-weight:600;color:#6b6b6b}
.result img{display:block;width:100%;height:auto;border-radius:14px;background:#efeee9}
.checker img.after{background-color:#fff;background-image:linear-gradient(45deg,#e3e1db 25%,transparent 25%),linear-gradient(-45deg,#e3e1db 25%,transparent 25%),
  linear-gradient(45deg,transparent 75%,#e3e1db 75%),linear-gradient(-45deg,transparent 75%,#e3e1db 75%);background-size:20px 20px;
  background-position:0 0,0 10px,10px -10px,-10px 0}
.invite{margin-top:20px;padding:24px;border-radius:20px;background:#1c1c1c;color:#fff}
.invite h2{color:#fff}
.invite p{margin:0 0 16px;color:#d6d6d6;max-width:52ch}
.invite .go{background:#fff;color:#1c1c1c}
.invite .go:hover{background:#efeee9}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:40px 0 0;padding:0;list-style:none;counter-reset:s}
.steps li{counter-increment:s;padding:20px;border-radius:14px;background:#efeee9}
.steps li::before{content:counter(s);display:block;margin-bottom:8px;font-size:28px;font-weight:300;line-height:1}
.others{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:40px}
.others a{display:block;padding:20px;border-radius:14px;background:#fff;border:1px solid #e3e1db;text-decoration:none}
.others a:hover{border-color:#6b6b6b}
.others strong{display:block;font-weight:600;margin-bottom:4px}
.others span{color:#6b6b6b;font-size:14px}
.fine{margin-top:40px;color:#6b6b6b;font-size:13px;max-width:72ch}
footer{display:flex;align-items:center;justify-content:center;gap:6px;padding:24px;color:#6b6b6b;font-size:12px}
.somi{display:block;height:13px;width:auto;opacity:.7}
.trap{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){*{transition:none!important}.go:active{transform:none}}`;

function layout(o: { title: string; description: string; path: string; site: string; body: string; script?: string; ld: unknown }): string {
  const url = `${o.site}${o.path}`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light"><meta name="theme-color" content="#f7f6f2">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:site_name" content="SOMI XL">
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}"><meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary">
${FAVICON}
<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, "\\u003c")}</script>
<style>${CSS}</style></head>
<body><header class="top"><a class="brand" href="/herramientas">${MARK}<span>Herramientas gratis</span></a><a class="enter" href="/">Entrar al estudio</a></header>
<main>${o.body}</main>
<footer><span>Hecho por</span>${SOMI}</footer>
${o.script ? `<script>${o.script}</script>` : ""}
</body></html>`;
}

function others(tools: Tool[], except?: string): string {
  return `<nav class="others" aria-label="Más herramientas">${tools.filter((t) => t.slug !== except).map((t) =>
    `<a href="/herramientas/${t.slug}"><strong>${esc(t.h1)}</strong><span>${esc(t.lead)}</span></a>`).join("")}</nav>`;
}

export function indexPage(tools: Tool[], site: string): string {
  return layout({
    title: INDEX.title, description: INDEX.description, path: "/herramientas", site,
    body: `<h1>Herramientas de imagen con IA, gratis</h1>
<p class="lead">Sin crear cuenta. Tres imágenes al día, con modelos de licencia abierta que puedes usar en tu trabajo.</p>
${others(tools)}`,
    ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: INDEX.title, description: INDEX.description, url: `${site}/herramientas`,
      inLanguage: "es" },
  });
}

export function toolPage(t: Tool, tools: Tool[], site: string, signup: string, perIp: number): string {
  const scales = t.scales ? `<fieldset class="chips"><legend>Tamaño</legend>${t.scales.map((s, i) =>
    `<label><input type="radio" name="escala" value="${s}"${i === 0 ? " checked" : ""}><span>${s}×</span></label>`).join("")}</fieldset>` : "";
  const body = `<h1>${esc(t.h1)}</h1>
<p class="lead">${esc(t.lead)}</p>
<section class="card" aria-labelledby="try">
<h2 id="try">Pruébalo gratis</h2>
<form id="f" novalidate>
<label class="drop" id="drop"><input id="imagen" name="imagen" type="file" accept="image/png,image/jpeg,image/webp">
<img id="pick" alt="" hidden><strong id="dropText">Arrastra una imagen o haz clic para elegirla</strong><small>JPG, PNG o WebP, hasta 10 MB</small></label>
<div class="trap" aria-hidden="true"><label>Sitio web <input name="sitio_web" tabindex="-1" autocomplete="off"></label></div>
<div class="row">${scales}<button class="go" id="go" type="submit" disabled>Procesar imagen</button><span class="left" id="left" aria-live="polite"></span></div>
</form>
<p class="status" id="status" role="status" aria-live="polite"></p>
<div class="bar" id="bar" hidden><i></i></div>
<div class="result${t.checker ? " checker" : ""}" id="result" hidden>
<figure><figcaption>Antes</figcaption><img id="before" alt="Tu imagen original"></figure>
<figure><figcaption>Después</figcaption><img id="after" class="after" alt="Resultado"></figure>
</div>
<div class="row" id="actions" hidden><a class="go" id="download" download="${t.download}.png">Descargar</a><button class="quiet" id="again" type="button">Probar con otra imagen</button></div>
<aside class="invite" id="invite" hidden><h2>Sigue creando con una cuenta</h2>
<p id="inviteText">Ya usaste tus ${perIp} imágenes gratis de hoy. Con una cuenta de SOMI XL sigues hoy mismo y abres el estudio completo: imagen, video, audio y efectos.</p>
<a class="go" href="${esc(signup)}">Crea tu cuenta</a></aside>
</section>
<ol class="steps">${t.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
${others(tools, t.slug)}
<p class="fine">Gratis, sin registro: ${perIp} imágenes al día por persona, que se renuevan a medianoche UTC (6 p. m. en la Ciudad de México). Modelo: ${esc(t.model)}. Tu imagen se procesa solo para darte el resultado y no se publica.</p>`;
  return layout({
    title: t.title, description: t.description, path: `/herramientas/${t.slug}`, site, body, script: CLIENT,
    ld: { "@context": "https://schema.org", "@type": "WebApplication", name: t.h1, description: t.description, url: `${site}/herramientas/${t.slug}`,
      applicationCategory: "MultimediaApplication", operatingSystem: "Web", inLanguage: "es", isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "MXN" } },
  });
}

// The page's script. It solves the bot check as soon as the page opens, so it is usually done by the time a file is
// chosen, then sends the file and follows the run until the result is there.
const CLIENT = `(function(){
var slug=location.pathname.split("/").filter(Boolean)[1],$=function(i){return document.getElementById(i)};
var f=$("f"),input=$("imagen"),drop=$("drop"),go=$("go"),st=$("status"),bar=$("bar"),left=$("left"),file=null,solved=null,limit=3;
function say(t,bad){st.textContent=t;st.classList.toggle("bad",!!bad)}
function invite(text){if(text)$("inviteText").textContent=text;$("invite").hidden=false;$("again").hidden=true;go.disabled=true}
var remaining=null;function showLeft(n,later){remaining=n;left.textContent=n>0?("Te quedan "+n+" de "+limit+" hoy"):"";if(n<=0&&!later)invite()}
function zero(b){var n=0;for(var i=0;i<b.length;i++){if(b[i]===0){n+=8;continue}return n+Math.clz32(b[i])-24}return n}
async function solve(c){var enc=new TextEncoder(),n=0;for(;;){var batch=[];for(var k=0;k<256;k++,n++)batch.push(crypto.subtle.digest("SHA-256",enc.encode(c.salt+":"+n)));
var out=await Promise.all(batch);for(var j=0;j<out.length;j++)if(zero(new Uint8Array(out[j]))>=c.bits)return String(n-out.length+j)}}
function challenge(){solved=fetch("/herramientas/api/reto",{cache:"no-store"}).then(function(r){return r.json()}).then(function(c){limit=c.limit;showLeft(c.left);
return solve(c).then(function(n){return{reto:c.reto,nonce:n}})});solved.catch(function(){});return solved}
challenge();
function choose(x){if(!x)return;if(!/^image\\/(png|jpeg|webp)$/.test(x.type))return say("Sube la imagen en JPG, PNG o WebP.",true);
if(x.size>10e6)return say("La imagen pesa más de 10 MB. Prueba con una más ligera.",true);
file=x;var p=$("pick");p.src=URL.createObjectURL(x);p.hidden=false;$("dropText").textContent=x.name;say("");if($("invite").hidden)go.disabled=false}
input.addEventListener("change",function(){choose(input.files[0])});
["dragenter","dragover"].forEach(function(e){drop.addEventListener(e,function(v){v.preventDefault();drop.classList.add("over")})});
["dragleave","drop"].forEach(function(e){drop.addEventListener(e,function(v){v.preventDefault();drop.classList.remove("over")})});
drop.addEventListener("drop",function(v){choose(v.dataTransfer.files[0])});
$("again").addEventListener("click",function(){$("result").hidden=true;$("actions").hidden=true;f.hidden=false;say("");input.value="";file=null;
$("download").hidden=false;$("pick").hidden=true;$("dropText").textContent="Arrastra una imagen o haz clic para elegirla";go.disabled=true});
f.addEventListener("submit",async function(e){e.preventDefault();if(!file)return say("Elige una imagen primero.",true);
go.disabled=true;say("Comprobando que eres una persona…");
try{var s=await solved}catch(x){say("No pudimos cargar la comprobación. Recarga la página.",true);go.disabled=false;return}
var d=new FormData(f);d.set("imagen",file);d.set("reto",s.reto);d.set("nonce",s.nonce);say("Subiendo tu imagen…");
var r,b;try{r=await fetch("/herramientas/api/"+slug,{method:"POST",body:d});b=await r.json()}catch(x){say("Se cortó la conexión. Inténtalo de nuevo.",true);go.disabled=false;challenge();return}
challenge();
if(r.status!==202){say(b.error||"Algo falló.",true);if(b.invite)invite(b.error+" Crea tu cuenta para seguir hoy mismo y abrir el estudio completo: imagen, video, audio y efectos.");else go.disabled=false;return}
showLeft(b.left,true);f.hidden=true;follow(b.id,Date.now())});
async function follow(id,t0){bar.hidden=false;
for(;;){var v;try{v=await (await fetch("/herramientas/api/resultado/"+id,{cache:"no-store"})).json()}catch(x){await wait(3000);continue}
if(v.status==="succeeded"&&v.output){bar.hidden=true;$("before").src=v.input;$("after").src=v.output;$("download").href=v.output;$("result").hidden=false;$("actions").hidden=false;
say("Listo.");if(remaining!==null&&remaining<=0)invite();return}
if(v.error||["failed","canceled","expired","lost"].indexOf(v.status)>=0){bar.hidden=true;say(v.error||"No pudimos procesar esta imagen.",true);$("actions").hidden=false;$("download").hidden=true;if(remaining!==null&&remaining<=0)invite();return}
var secs=Math.round((Date.now()-t0)/1000);
if(v.status==="running"){bar.firstChild.style.width=Math.round((v.progress||0)*100)+"%";say("Procesando tu imagen…")}
else if(v.queue)say("En fila: hay "+v.queue+" antes que tú.");
else say(secs>8?"Encendiendo la GPU. La primera imagen en un rato puede tardar un minuto.":"Preparando…");
await wait(1500)}}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
})();`;
