// SOMI XL's front door (server/somi-puerta.ts): the template gallery at / for whoever is not signed in, /entrar and the
// destination a sign-in lands on, /cotizar and its limits, and the admin list of quotes. The real server.ts is started
// against a small fake of Supabase Auth, as test/somi-auth.test.ts does, so what is tested is what xl.somi.city runs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { clientAddress, contactoValido, DailyQuota, DESTINOS, landing } from "../server/somi-puerta.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const KID = "puerta-key";

function jwt(claims: Record<string, unknown>): string {
  const h = Buffer.from(JSON.stringify({ alg: "ES256", kid: KID, typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const sig = sign("sha256", Buffer.from(`${h}.${p}`), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return `${h}.${p}.${sig.toString("base64url")}`;
}

// ---- the fake Supabase Auth: just what an email sign-in needs ----
type User = { id: string; email: string; app_metadata?: Record<string, unknown> };
let SB = "";
const codes = new Map<string, { challenge: string; user: User }>();
let nextUser: User = { id: "u-a", email: "a@example.com" };
let fake: Server;

async function startFake() {
  fake = createServer(async (req, res) => {
    const url = new URL(req.url!, "http://x");
    let raw = "";
    for await (const c of req) raw += c;
    const body = raw ? JSON.parse(raw) : {};
    const json = (status: number, b: unknown) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(b)); };
    if (url.pathname === "/auth/v1/.well-known/jwks.json") {
      return json(200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: KID, alg: "ES256", use: "sig" }] });
    }
    if (url.pathname === "/auth/v1/otp") {
      codes.set(`code-${codes.size + 1}`, { challenge: body.code_challenge, user: nextUser });
      return json(200, {});
    }
    if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "pkce") {
      const c = codes.get(body.auth_code);
      if (!c || createHash("sha256").update(body.code_verifier).digest("base64url") !== c.challenge) return json(400, { msg: "invalid flow state" });
      codes.delete(body.auth_code);
      const u = c.user;
      return json(200, { access_token: jwt({ sub: u.id, email: u.email, aud: "authenticated", role: "authenticated", iss: `${SB}/auth/v1`,
        exp: Math.floor(Date.now() / 1000) + 3600, app_metadata: { provider: "email", ...(u.app_metadata ?? {}) } }),
      refresh_token: `rt-${u.id}`, expires_in: 3600 });
    }
    json(404, {});
  });
  await new Promise<void>((r) => fake.listen(0, "127.0.0.1", r));
  SB = `http://127.0.0.1:${(fake.address() as AddressInfo).port}`;
}
after(() => fake?.close());

// ---- the pieces on their own ----
test("only the studio's own routes can be a destination, whatever the cookie says", () => {
  assert.deepEqual(DESTINOS, { imagen: "/#/app/create-image", video: "/#/app/h3-video" });
  assert.equal(landing("xl_para=video"), "/#/app/h3-video");
  assert.equal(landing("a=1; xl_para=imagen"), "/#/app/create-image");
  for (const bad of ["xl_para=https://evil.example", "xl_para=//evil.example", "xl_para=toString", "xl_para=", undefined]) {
    assert.equal(landing(bad), "/", String(bad));
  }
});

test("contact is an email or a WhatsApp number", () => {
  for (const ok of ["ana@example.com", "+52 55 1234 5678", "(55) 1234-5678", "5512345678"]) assert.ok(contactoValido(ok), ok);
  for (const bad of ["ana", "ana@", "12345", "+52 55 1234 5678 9999 9", "llámame", "@example.com"]) assert.ok(!contactoValido(bad), bad);
});

test("the limits count addresses as somi-tools.ts does: hashed, IPv6 by /64, the first X-Forwarded-For entry behind a proxy", () => {
  const req = (xff: string, remote = "10.0.0.9") => ({ headers: { "x-forwarded-for": xff }, socket: { remoteAddress: remote } });
  assert.equal(clientAddress(req("203.0.113.7, 10.1.1.1"), true), "203.0.113.7");
  assert.equal(clientAddress(req("203.0.113.7"), false), "10.0.0.9", "locally the header is the visitor's own say");
  assert.equal(clientAddress(req("2001:db8:aa:bb:1:2:3:4"), true), "2001:db8:aa:bb::/64");
  assert.equal(clientAddress(req("2001:db8:aa:bb::9"), true), "2001:db8:aa:bb::/64");
  let day = new Date("2026-11-28T10:00:00Z");
  const dir = mkdtempSync(join(tmpdir(), "xl-quota-"));
  const q = new DailyQuota({ perIp: 2, perDay: 3, file: join(dir, "q.json"), now: () => day });
  q.record("1.1.1.1"); q.record("1.1.1.1");
  assert.equal(q.refuse("1.1.1.1"), "visitor");
  assert.equal(q.refuse("2.2.2.2"), null);
  q.record("2.2.2.2");
  assert.equal(q.refuse("3.3.3.3"), "everyone", "the ceiling for everyone");
  const saved = readFileSync(join(dir, "q.json"), "utf-8");
  assert.ok(!saved.includes("1.1.1.1") && !saved.includes("2.2.2.2"), "no address is written down");
  day = new Date("2026-11-29T00:00:01Z");
  assert.equal(q.refuse("1.1.1.1"), null, "a new UTC day starts again");
});

// ---- the real server ----
async function freePort(): Promise<number> {
  const s = createServer();
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  const p = (s.address() as AddressInfo).port;
  await new Promise((r) => s.close(r));
  return p;
}

async function start(env: Record<string, string>): Promise<{ proc: ChildProcess; base: string }> {
  const port = await freePort();
  const proc = spawn(process.execPath, ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", "server/server.ts"], {
    cwd: ROOT, stdio: ["ignore", "pipe", "pipe"],
    env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, PORT: String(port), ...env },
  });
  let log = "";
  await new Promise<void>((ok, fail) => {
    const t = setTimeout(() => fail(new Error(`the studio did not start:\n${log}`)), 30000);
    proc.stdout!.on("data", (d: Buffer) => { log += d; if (log.includes("SOMI XL on")) { clearTimeout(t); ok(); } });
    proc.stderr!.on("data", (d) => { log += d; });
    proc.on("exit", (c) => { clearTimeout(t); fail(new Error(`the studio exited (${c}):\n${log}`)); });
  });
  return { proc, base: `http://127.0.0.1:${port}` };
}
const stop = (p?: ChildProcess) => { p?.removeAllListeners("exit"); p?.kill(); };

let studio: ChildProcess;
let BASE = "";
let OUT = "";
before(async () => {
  await startFake();   // first: the studio is started against it
  OUT = mkdtempSync(join(tmpdir(), "xl-puerta-"));
  const plantillas = join(OUT, "plantillas");
  mkdirSync(plantillas);
  writeFileSync(join(plantillas, "catalogo.json"), JSON.stringify([
    { slug: "despacho-legal", nombre: "Despacho Legal", linea: "Para un despacho.", tipo: "next" },
    { slug: "altiva-corporativa", nombre: "Altiva Corporativa", linea: "Para una firma corporativa.", tipo: "html" },
    { slug: "verda", nombre: "Verda", linea: "Un ejemplo hecho a la medida.", grupo: "medida", etiqueta: "Ejemplo en inglés" },
    { slug: "torre", nombre: "Torre", linea: "Para una torre de oficinas.", tipo: "next" },
    { slug: "sin-portada", nombre: "Sin Portada", linea: "Todavía sin portada.", tipo: "next" }]));
  // the home shows a template only once its desktop cover exists; torre also has its scroll strip
  mkdirSync(join(plantillas, "portadas"));
  for (const f of ["despacho-legal-escritorio", "altiva-corporativa-escritorio", "verda-escritorio", "torre-escritorio", "torre-recorrido"]) writeFileSync(join(plantillas, "portadas", `${f}.webp`), "");
  // altiva, verda and despacho-legal have their hero video (the MP4 and its first frame); torre has only its strip
  for (const f of ["altiva-corporativa-video.mp4", "altiva-corporativa-video.webp", "verda-video.mp4", "verda-video.webp",
    "despacho-legal-video.mp4", "despacho-legal-video.webp"]) writeFileSync(join(plantillas, "portadas", f), "");
  ({ proc: studio, base: BASE } = await start({ FREEFIELD_OUT: OUT, SUPABASE_URL: SB, SUPABASE_ANON_KEY: "anon-key",
    FREEFIELD_PLANTILLAS: plantillas, XL_COTIZAR_PER_IP: "3" }));
});
after(() => stop(studio));

const get = (path: string, cookie = "", init: RequestInit = {}) =>
  fetch(`${BASE}${path}`, { redirect: "manual", ...init, headers: { cookie, ...(init.headers ?? {}) } });
const jar = (...lists: string[][]) => lists.flat().map((c) => c.split(";")[0]).filter((c) => !c.endsWith("=")).join("; ");

/** An email sign-in in a browser that already holds `cookies`: where the callback lands, and the session. */
async function signIn(user: User, cookies = ""): Promise<{ location: string; session: string; set: string[] }> {
  nextUser = user;
  const asked = await get("/auth/email", cookies, { method: "POST", body: new URLSearchParams({ email: user.email }),
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  assert.equal(asked.status, 200);
  const pkce = jar(asked.headers.getSetCookie());
  const code = [...codes.keys()].at(-1)!;
  const back = await get(`/auth/callback?code=${code}`, [cookies, pkce].filter(Boolean).join("; "));
  assert.equal(back.status, 303);
  const set = back.headers.getSetCookie();
  return { location: back.headers.get("location")!, session: jar(set.filter((c) => /^xl_(at|rt)=/.test(c))), set };
}

test("signed out, / is the template gallery: the showcase, the templates with a cover, the ways in; the studio around it stays shut", async () => {
  const r = await get("/");
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /<h1 class="sr">SOMI XL: plantillas web, imágenes y video con IA<\/h1>/);
  assert.doesNotMatch(html, /Continuar con Google/, "not the door");
  // the showcase: the featured sites in DESTACADAS order (altiva first, then the made-to-order verda and torre), each
  // name in its own kit face; despacho-legal, in the catalogue but not featured, gets no slide
  const slides = [...html.matchAll(/<div class="g-slide[^"]*" id="g-d(\d)"[^>]*aria-label="([^"]+)"/g)].map((m) => m[2]);
  assert.deepEqual(slides, ["1 de 3: Altiva", "2 de 3: Verda", "3 de 3: Torre"]);
  assert.match(html, /<h2 class="g-titulo" id="g-t0" style="--n:6;font-family:'neue-haas-grotesk-display'[^"]*;font-weight:700"/);
  assert.match(html, /<h2 class="g-titulo" id="g-t1" style="--n:5;font-family:'nimbus-sans-extended'[^"]*;font-weight:700"/);
  // a made-to-order site says so on its slide, keeps its tag and is quoted, not bought
  assert.match(html, /<p class="g-meta"><span>Hecho a la medida<\/span><time class="g-fecha"[^>]*>[^<]+<\/time><span>Farmacia<\/span><span class="g-chip">Ejemplo en inglés<\/span><\/p>/);
  assert.match(html, /<a class="g-pill dark" href="\/cotizar\?plantilla=verda">Cotizar algo así<span class="sr">, como Verda<\/span><\/a>/);
  assert.doesNotMatch(html, /href="\/cotizar\?plantilla=verda">Comprar/, "never for sale");
  assert.match(html, /<h2 class="g-titulo" id="g-t2" style="--n:5;font-family:'franklin-gothic-compressed'/);
  assert.match(html, /id="g-d1"[^>]*inert/, "only the slide on show can be reached");
  assert.match(html, /aria-roledescription="carrusel"/);
  assert.match(html, /<span class="g-av" aria-hidden="true"><svg class="mark g-av-mark"[^>]*viewBox="0 14\.74 205 95\.26"/, "the badge's mark is cropped to its drawing, so it sits centred");
  assert.match(html, /\.top\{grid-template-columns:auto minmax\(0,1fr\) auto;/, "on a phone the search stays in the bar, between the mark and the menu");
  assert.doesNotMatch(html, /\.g-search\{grid-column:1\/-1;grid-row:2\}/, "never on a row of its own under the bar");
  assert.match(html, /\.g-search input\{[^}]*background:#e2e0da;/, "the search is a flat fill a step darker than the page, like Awwwards");
  assert.match(html, /\.g-search input::placeholder\{color:var\(--fg\);opacity:1\}/, "its placeholder in the text colour");
  assert.match(html, /class="g-dot" aria-controls="g-d0" aria-label="Altiva" aria-current="true" style="--turno:10s"/, "a slide with its video turns after the video's 10 s");
  assert.match(html, /aria-label="Torre"><i><\/i><\/button>/, "one without keeps the strip's turn");
  assert.match(html, /\.g-dot\[aria-current\] i::after\{animation:g-llena var\(--turno,5\.5s\) linear forwards\}/);
  // the hero's video: muted, inline, looping, nothing loaded until the script asks; only the first slide's poster
  // comes in with the page, the others' when their turn is near
  assert.match(html, /id="g-d0"[\s\S]*?<span class="g-screen g-vid"><video muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback poster="\/plantillas\/portadas\/altiva-corporativa-video\.webp\?v=0" data-src="\/plantillas\/portadas\/altiva-corporativa-video\.mp4\?v=0" data-portada="\/plantillas\/portadas\/altiva-corporativa-escritorio\.webp"><\/video><\/span>/);
  assert.match(html, /<video muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback data-poster="\/plantillas\/portadas\/verda-video\.webp\?v=0" data-src="\/plantillas\/portadas\/verda-video\.mp4\?v=0" data-portada="\/plantillas\/portadas\/verda-escritorio\.webp"><\/video>/);
  assert.doesNotMatch(html, /despacho-legal-video/, "a site that is not featured has no video in the showcase");
  assert.doesNotMatch(html, /<video[^>]* src=/, "no video file is asked for before the script picks one");
  assert.doesNotMatch(html, /torre-video/);
  assert.match(html, /\.g-screen video\{display:block;width:100%;height:100%;object-fit:cover;/, "it fills the frame, the phone's 4:3 cropping it");
  assert.match(html, /<button type="button" class="g-sig" aria-label="Siguiente plantilla"><svg/, "a next arrow, not a pause button");
  assert.doesNotMatch(html, /g-pausa|Pausar/);
  assert.match(html, /url\(\/plantillas\/portadas\/torre-recorrido\.webp\)/, "torre plays its scroll strip");
  // the hover strip is downloaded only where a mouse can show it, motion is allowed and the browser is not saving data
  assert.match(html, /<span class="g-run" style="--run:url\(\/plantillas\/portadas\/torre-recorrido\.webp\)"><\/span>/);
  assert.doesNotMatch(html, /class="g-run" style="background-image/, "never fetched by a phone that cannot hover");
  assert.match(html, /@media \(hover:hover\) and \(prefers-reduced-motion:no-preference\)\{:root:not\(\.g-ahorro\) \.g-run\{background-image:var\(--run\)\}\}/);
  assert.match(html, /navigator\.connection\.saveData\)document\.documentElement\.classList\.add\("g-ahorro"\)<\/script>\n<main>/, "set before the cards");
  // standing still (reduced motion, data saver) a slide shows its cover, not the video's first frame
  assert.match(html, /data-src="\/plantillas\/portadas\/altiva-corporativa-video\.mp4\?v=0" data-portada="\/plantillas\/portadas\/altiva-corporativa-escritorio\.webp"><\/video>/);
  assert.match(html, /if\(quieto\)\{if\(v\.dataset\.portada&&v\.getAttribute\("poster"\)!==v\.dataset\.portada\)v\.setAttribute\("poster",v\.dataset\.portada\)\}/);
  // a shared link gets a preview, as /herramientas does
  assert.match(html, /<meta property="og:title" content="SOMI XL"><meta property="og:description" content="Plantillas web, imágenes y video con IA/);
  assert.match(html, /<meta property="og:url" content="https:\/\/xl\.somi\.city\/">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/xl\.somi\.city\/brand\/xl-compartir\.png\?v=[0-9a-f]{10}">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/xl\.somi\.city\/">/);
  assert.match(html, /<footer><span>Hecho por<\/span><svg class="somi"[\s\S]*?<\/svg><span aria-hidden="true">·<\/span><a href="https:\/\/somi\.city\/privacy">Aviso de privacidad<\/a><\/footer>/);
  assert.match(html, /href="\/cotizar\?plantilla=torre"/);
  // the meta row boxes only the date; the site sits in its browser frame
  assert.match(html, /<p class="g-meta"><span>Plantilla destacada<\/span><time class="g-fecha" datetime="\d{4}-\d{2}-\d{2}">[^<]+<\/time><span>Oficinas corporativas<\/span><\/p>/);
  assert.match(html, /<span class="g-bar" aria-hidden="true"><i><\/i><i><\/i><i><\/i><span class="g-url">xl\.somi\.city\/plantillas\/torre<\/span><\/span>/);
  assert.match(html, /<a class="g-pill dark" href="\/cotizar\?plantilla=torre">Comprar<span class="sr"> Torre<\/span><\/a>/);
  assert.doesNotMatch(html, /Lo quiero|carrito/i, "no cart");
  assert.doesNotMatch(html, /\$\d|precio/i, "no prices");
  // the cards: only templates with a desktop cover, made-to-order apart
  assert.doesNotMatch(html, /sin-portada/, "no cover, no card");
  assert.match(html, /\/plantillas\/portadas\/verda-escritorio\.webp/);
  assert.match(html, /id="g-medida"/);
  for (const href of ["/plantillas", "/entrar?para=imagen", "/entrar?para=video", "/cotizar", "https://somi.city"]) {
    assert.ok(html.includes(`href="${href}"`), href);
  }
  assert.match(html, /<a class="entrar" href="\/entrar">Entrar<\/a>/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /use\.typekit\.net\/mwl5cya\.css/);
  assert.doesNotMatch(html, /fonts\.googleapis/, "display faces come from the kit only");
  assert.doesNotMatch(html, /—/, "no em dashes");
  assert.equal((await get("/api/history")).status, 401);
  assert.equal((await get("/api/apps")).status, 401);
  const other = await get("/index.html");
  assert.equal(other.status, 401, "any other page is still the door");
  assert.match(await other.text(), /Continuar con Google/);
});

test("the XL intro plays on the home every time, on the door once per visit (sessionStorage), and not on /cotizar", async () => {
  const intro = /<div class="intro" aria-hidden="true" title="Saltar"><video muted playsinline/;
  const home = await (await get("/")).text();
  assert.match(home, /<script>try\{if\(matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches\)document\.documentElement\.classList\.add\("no-intro"\)/,
    "the home: every time it opens, never under reduced motion");
  assert.doesNotMatch(home, /sessionStorage\.getItem\("somi-xl-intro"\)/, "the home does not skip it for having played already");
  assert.match(await (await get("/entrar")).text(), /sessionStorage\.getItem\("somi-xl-intro"\)==="1"\|\|matchMedia\("\(prefers-reduced-motion: reduce\)"\)/,
    "the door: once per visit, never under reduced motion");
  for (const path of ["/", "/entrar"]) {
    const html = await (await get(path)).text();
    assert.match(html, intro, path);
    assert.match(html, /sessionStorage\.setItem\("somi-xl-intro","1"\)/, path);
    assert.match(html, /setTimeout\(finish,6000\)/, `${path}: it can never hold the page shut`);
    assert.doesNotMatch(html, /localStorage\.(get|set)Item\("somi-xl-intro"/, `${path}: not once per browser any more`);
  }
  assert.doesNotMatch(await (await get("/cotizar")).text(), intro, "only the home and the door");
});

test("/entrar is the door; ?para=video is remembered and the sign-in lands on H3 Video, once", async () => {
  const door = await get("/entrar?para=video");
  assert.equal(door.status, 200);
  assert.match(await door.text(), /Continuar con Google[\s\S]*action="\/auth\/email"/);
  const para = door.headers.getSetCookie().find((c) => c.startsWith("xl_para="))!;
  assert.match(para, /^xl_para=video; Path=\/; HttpOnly; SameSite=Lax; Max-Age=3600$/);
  const { location, set } = await signIn({ id: "u-video", email: "video@example.com" }, jar([para]));
  assert.equal(location, "/#/app/h3-video");
  assert.ok(set.some((c) => /^xl_para=;.*Max-Age=0/.test(c)), "the wish is spent");
  const imagen = await get("/entrar?para=imagen");
  const again = await signIn({ id: "u-imagen", email: "imagen@example.com" }, jar(imagen.headers.getSetCookie()));
  assert.equal(again.location, "/#/app/create-image");
});

test("the sign-in card links Somi's privacy notice under the way in, in the card's own style", async () => {
  const html = await (await get("/entrar")).text();
  const card = /<section class="card"[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
  assert.match(card, /Mandarme el enlace<\/button>\n<\/form>\n<p class="priv">Consulta cómo usamos tus datos en el <a href="https:\/\/somi\.city\/privacy" target="_blank" rel="noopener">aviso de privacidad<span class="sr"> \(se abre en otra pestaña\)<\/span><\/a>\.<\/p>/);
  assert.match(html, /\.priv\{margin:16px 0 0;color:#6b6b6b;font-size:12px;/);
  assert.match(html, /<meta name="description" content="Imágenes y video con IA, en un solo estudio\.">/);
  assert.doesNotMatch(card, /[—–]/, "no dashes");
  // small grey text at 4.5:1 or more on the white card
  assert.match(html, /\.or\{[^}]*color:#767676;/);
  assert.match(html, /footer\{[^}]*color:#767676;/);
  assert.doesNotMatch(html, /#8c8c8c/i);
});

test("the favicon, the touch icon and the share picture are public, cached and real; the rest of /brand is not", async () => {
  const ico = await get("/favicon.ico");
  assert.equal(ico.status, 200);
  assert.equal(ico.headers.get("content-type"), "image/x-icon");
  assert.equal(ico.headers.get("cache-control"), "public, max-age=86400, stale-while-revalidate=604800");
  const icoBytes = Buffer.from(await ico.arrayBuffer());
  assert.deepEqual([...icoBytes.subarray(0, 6)], [0, 0, 1, 0, 3, 0], "an ICO with three pictures");
  assert.deepEqual([0, 1, 2].map((i) => icoBytes[6 + 16 * i]), [16, 32, 48]);
  const etag = ico.headers.get("etag")!;
  assert.match(etag, /^"[0-9a-f]{10}"$/);
  assert.equal((await get("/favicon.ico", "", { headers: { "if-none-match": etag } })).status, 304);
  assert.equal((await get("/favicon.ico", "", { method: "HEAD" })).headers.get("content-length"), String(icoBytes.length));
  const png = (b: Buffer) => ({ sig: b.subarray(1, 4).toString(), w: b.readUInt32BE(16), h: b.readUInt32BE(20) });
  for (const path of ["/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"]) {
    const r = await get(path);
    assert.equal(r.status, 200, path);
    assert.deepEqual(png(Buffer.from(await r.arrayBuffer())), { sig: "PNG", w: 180, h: 180 });
  }
  const home = await (await get("/")).text();
  const shared = /<meta property="og:image" content="https:\/\/xl\.somi\.city(\/brand\/xl-compartir\.png\?v=[0-9a-f]{10})">/.exec(home)![1];
  const pic = await get(shared);
  assert.equal(pic.status, 200);
  assert.equal(pic.headers.get("content-type"), "image/png");
  assert.equal(pic.headers.get("cache-control"), "public, max-age=31536000, immutable", "its hashed address can be kept for a year");
  assert.deepEqual(png(Buffer.from(await pic.arrayBuffer())), { sig: "PNG", w: 1200, h: 630 });
  assert.equal((await get("/brand/xl-compartir.png?v=old")).headers.get("cache-control"), "public, max-age=86400, stale-while-revalidate=604800");
  for (const shut of ["/brand/xl-icono-midnight.svg", "/brand/somi-xl-icon.svg", "/brand/xl-favicon.ico", "/favicon.ico/", "/favicon.ico.bak"]) {
    assert.equal((await get(shut)).status, 401, shut);
  }
  assert.equal((await get("/favicon.ico", "", { method: "POST" })).status, 401, "read only");
});

test("search engines may list /, /plantillas, /cotizar and /herramientas, and nothing else", async () => {
  const robots = await (await get("/robots.txt")).text();
  assert.equal(robots, "User-agent: *\nAllow: /$\nAllow: /plantillas\nAllow: /cotizar\nAllow: /herramientas\n"
    + "Allow: /favicon.ico\nAllow: /apple-touch-icon.png\nAllow: /brand/xl-compartir.png\nDisallow: /\n\nSitemap: https://xl.somi.city/sitemap.xml\n");
  const sitemap = await (await get("/sitemap.xml")).text();
  for (const loc of ["https://xl.somi.city/", "https://xl.somi.city/plantillas", "https://xl.somi.city/cotizar", "https://xl.somi.city/herramientas"]) {
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), loc);
  }
  assert.doesNotMatch(sitemap, /entrar|gracias|plantillas\/[a-z]/, "not the door, the thank-you page or a preview");
});

test("an unknown para is ignored, and without one the sign-in lands on / as before", async () => {
  for (const p of ["https%3A%2F%2Fevil.example", "%2F%2Fevil.example", "toString", "VIDEO"]) {
    const r = await get(`/entrar?para=${p}`);
    assert.equal(r.status, 200);
    assert.ok(!r.headers.getSetCookie().some((c) => /^xl_para=[^;]/.test(c)), p);
  }
  assert.equal((await signIn({ id: "u-plain", email: "plain@example.com" })).location, "/");
  assert.equal((await signIn({ id: "u-forged", email: "forged@example.com" }, "xl_para=https://evil.example")).location, "/");
});

test("signed in, /entrar?para= goes straight there, and / is the studio", async () => {
  const { session } = await signIn({ id: "u-in", email: "in@example.com" });
  const r = await get("/entrar?para=video", session);
  assert.equal(r.status, 303);
  assert.equal(r.headers.get("location"), "/#/app/h3-video");
  assert.equal((await get("/entrar", session)).headers.get("location"), "/");
  const home = await get("/", session);
  assert.equal(home.status, 200);
  assert.doesNotMatch(await home.text(), /SOMI XL: plantillas web, imágenes y video con IA/);
});

test("/cotizar prefills the template by its catalogue name, shows an unknown slug as it is, and refuses anything else", async () => {
  const known = await (await get("/cotizar?plantilla=despacho-legal")).text();
  assert.match(known, /Plantilla: <b>Despacho Legal<\/b>/);
  assert.match(known, /name="plantilla" value="despacho-legal"/);
  assert.doesNotMatch(known, /Sitio a la medida/, "a template keeps its chip");
  const medida = await (await get("/cotizar?plantilla=verda")).text();
  assert.match(medida, /<span>Sitio a la medida como <b>Verda<\/b><\/span>/, "a made-to-order example is not a template");
  assert.doesNotMatch(medida, /Plantilla: /);
  assert.match(medida, /name="plantilla" value="verda"/, "the stored quote still names the slug");
  const slug = await (await get("/cotizar?plantilla=x")).text();
  assert.match(slug, /Plantilla: <b>x<\/b>/);
  for (const bad of ["..%2F..%2Fetc", "%3Cscript%3E", "A-Mayus", "a".repeat(41)]) {
    const page = await (await get(`/cotizar?plantilla=${bad}`)).text();
    assert.doesNotMatch(page, /Plantilla:/, bad);
    assert.match(page, /name="plantilla" value=""/);
  }
  const empty = await get("/cotizar");
  assert.equal(empty.status, 200);
  const html = await empty.text();
  for (const f of ["nombre", "contacto", "necesidad", "presupuesto", "sitio", "t"]) assert.match(html, new RegExp(`name="${f}"`));
  assert.match(html, /Correo o WhatsApp/);
  // LFPDPPP 2025 art. 16 fr. II: the simplified notice next to the button (who, where, what, what for, how to limit it
  // or exercise ARCO) and the full notice's address, all as Somi publishes them at somi.city/privacy
  const aviso = /<p class="aviso">([\s\S]*?)<\/p>\s*<button class="send" type="submit">/.exec(html)?.[1] ?? "";
  assert.ok(aviso, "the notice sits right before the button");
  assert.match(aviso, /Aviso de privacidad simplificado/);
  assert.match(aviso, /Somi AI Solutions &amp; Marketing, con domicilio en Guaymas, Sonora, México, es responsable de tus datos personales/);
  assert.match(aviso, /tu nombre, tu correo o número de WhatsApp/);
  assert.match(aviso, /para responder tu solicitud/);
  assert.match(aviso, /derechos ARCO, escribe a <a href="mailto:office@somi\.city">office@somi\.city<\/a>/);
  assert.match(aviso, /<a href="https:\/\/somi\.city\/privacy" target="_blank" rel="noopener">aviso de privacidad integral/);
  assert.doesNotMatch(aviso, /[—–]/, "no dashes");
  assert.match(html, /<meta property="og:title" content="Cotizar mi proyecto · SOMI XL">/);
  assert.match(html, /<meta property="og:url" content="https:\/\/xl\.somi\.city\/cotizar">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/xl\.somi\.city\/brand\/xl-compartir\.png\?v=[0-9a-f]{10}">/);
  assert.match(html, /<meta name="twitter:image" content="https:\/\/xl\.somi\.city\/brand\/xl-compartir\.png\?v=[0-9a-f]{10}">/);
  assert.match(known, /<link rel="canonical" href="https:\/\/xl\.somi\.city\/cotizar">/, "one address for every prefilled form");
  assert.match(html, /input::placeholder,textarea::placeholder\{color:var\(--dim\);opacity:1\}/, "placeholders at 4.5:1 in both themes");
});

const stampOf = async (q = "") => /name="t" value="([^"]+)"/.exec(await (await get(`/cotizar${q}`)).text())![1];
const send = (fields: Record<string, string>, headers: Record<string, string> = {}) =>
  get("/cotizar", "", { method: "POST", body: new URLSearchParams(fields), headers: { "content-type": "application/x-www-form-urlencoded", ...headers } });
const lines = () => existsSync(join(OUT, "cotizaciones.jsonl"))
  ? readFileSync(join(OUT, "cotizaciones.jsonl"), "utf-8").split("\n").filter(Boolean) : [];

test("a quote request is one JSON line with what was asked and no address; the limits refuse the rest", async () => {
  const fresh = await stampOf();
  const tooFast = await send({ nombre: "Ana", contacto: "ana@example.com", necesidad: "Una página", t: fresh });
  assert.equal(tooFast.status, 400);
  assert.match(await tooFast.text(), /Fue muy rápido/);
  const forged = await send({ nombre: "Ana", contacto: "ana@example.com", necesidad: "Una página", t: `${Date.now() - 60000}.forged` });
  assert.equal(forged.status, 400);
  assert.equal(lines().length, 0);

  await new Promise((r) => setTimeout(r, 3100));   // a person takes longer than that to fill it
  const t = fresh;
  const ok = { nombre: "Ana Pérez", contacto: "+52 55 1234 5678", necesidad: "Una página para mi despacho.\nCon blog.", presupuesto: "Lo platicamos", plantilla: "despacho-legal", t };
  const r = await send(ok);
  assert.equal(r.status, 303, await r.clone().text());
  assert.equal(r.headers.get("location"), "/cotizar/gracias");
  const thanks = await get("/cotizar/gracias");
  assert.equal(thanks.status, 200);
  const thanksHtml = await thanks.text();
  assert.match(thanksHtml, /Gracias, te escribimos pronto\./);
  assert.match(thanksHtml, /<meta name="robots" content="noindex">/, "a thank-you page is never a search result");
  assert.doesNotMatch(thanksHtml, /rel="canonical"/);
  assert.match(thanksHtml, /href="\/"/);
  assert.equal(lines().length, 1);
  const entry = JSON.parse(lines()[0]);
  assert.deepEqual(Object.keys(entry).sort(), ["contacto", "fecha", "necesidad", "nombre", "plantilla", "presupuesto"]);
  assert.equal(entry.nombre, "Ana Pérez");
  assert.equal(entry.necesidad, "Una página para mi despacho.\nCon blog.");
  assert.equal(entry.plantilla, "despacho-legal");
  assert.ok(!Number.isNaN(Date.parse(entry.fecha)));
  assert.doesNotMatch(readFileSync(join(OUT, "cotizaciones.jsonl"), "utf-8"), /127\.0\.0\.1|::1/, "no address");

  // the hidden field: thanked, and nothing kept
  const bot = await send({ ...ok, sitio: "https://spam.example" });
  assert.equal(bot.status, 303);
  assert.equal(lines().length, 1);
  // too long, not a contact, nothing asked: refused with the values kept
  const long = await send({ ...ok, nombre: "a".repeat(81) });
  assert.equal(long.status, 400);
  assert.match(await long.text(), /demasiado largo/);
  const notContact = await send({ ...ok, contacto: "llámame" });
  assert.equal(notContact.status, 400);
  const page = await notContact.text();
  assert.match(page, /role="alert">Escribe un correo o un número de WhatsApp\./);
  assert.match(page, /value="Ana Pérez"/);
  assert.equal((await send({ ...ok, necesidad: "   " })).status, 400);
  assert.equal((await send({ ...ok, necesidad: "x".repeat(17000) })).status, 413);
  assert.equal(lines().length, 1);
  // from another site: foreign() refuses it before /cotizar sees it
  const cross = await send(ok, { origin: "https://evil.example", "sec-fetch-site": "cross-site" });
  assert.equal(cross.status, 403);
  // three per address a day here (XL_COTIZAR_PER_IP=3): two more, then 429 in Spanish
  assert.equal((await send({ ...ok, nombre: "Beto", plantilla: "" })).status, 303);
  assert.equal((await send({ ...ok, nombre: "Carla", contacto: "carla@example.com" })).status, 303);
  const four = await send({ ...ok, nombre: "Dani" });
  assert.equal(four.status, 429);
  assert.match(await four.text(), /Ya recibimos varias solicitudes desde tu conexión hoy/);
  assert.equal(lines().length, 3);
  const limits = readFileSync(join(OUT, "cotizar-limits.json"), "utf-8");
  assert.doesNotMatch(limits, /127\.0\.0\.1|::1/, "the count keeps no address either");
});

test("/api/cotizaciones: 401 signed out, 403 for a client, newest first for an admin", async () => {
  assert.equal((await get("/api/cotizaciones")).status, 401);
  const client = await signIn({ id: "u-client", email: "client@example.com" });
  const refused = await get("/api/cotizaciones", client.session);
  assert.equal(refused.status, 403);
  assert.match((await refused.json()).error, /administradores/);
  const somi = await signIn({ id: "u-somi", email: "somi@example.com", app_metadata: { xl_admin: true } });
  const r = await get("/api/cotizaciones", somi.session);
  assert.equal(r.status, 200);
  type Row = { nombre: string; fecha: string; plantilla: string | null; plantilla_nombre: string | null; plantilla_texto: string | null };
  const { cotizaciones } = await r.json() as { cotizaciones: Row[] };
  assert.deepEqual(cotizaciones.map((c) => c.nombre), ["Carla", "Beto", "Ana Pérez"]);
  assert.equal(cotizaciones[2].plantilla_nombre, "Despacho Legal");
  assert.equal(cotizaciones[2].plantilla_texto, "Plantilla: Despacho Legal");
  assert.equal(cotizaciones[1].plantilla_texto, null, "no template, no wording");
  // a quote that started from a made-to-order example reads the same as its chip
  appendFileSync(join(OUT, "cotizaciones.jsonl"), JSON.stringify({ fecha: "2099-01-01T00:00:00.000Z", nombre: "Dora",
    contacto: "dora@example.com", necesidad: "Algo así.", presupuesto: null, plantilla: "verda" }) + "\n");
  const [dora] = (await (await get("/api/cotizaciones", somi.session)).json() as { cotizaciones: Row[] }).cotizaciones;
  assert.equal(dora.plantilla, "verda");
  assert.equal(dora.plantilla_nombre, "Verda");
  assert.equal(dora.plantilla_texto, "Sitio a la medida como Verda");
  assert.equal((await get("/api/history", "")).status, 401, "the studio's own API is still shut");
});

test("locally, with no accounts, / is the studio as before and /cotizar works; on a pod behind its passcode, nothing changes", async () => {
  const local = await start({ FREEFIELD_OUT: mkdtempSync(join(tmpdir(), "xl-puerta-local-")) });
  try {
    const home = await fetch(`${local.base}/`);
    assert.equal(home.status, 200);
    assert.doesNotMatch(await home.text(), /SOMI XL: plantillas web, imágenes y video con IA/);
    assert.equal((await fetch(`${local.base}/cotizar`)).status, 200);
    const entrar = await fetch(`${local.base}/entrar?para=imagen`, { redirect: "manual" });
    assert.equal(entrar.status, 303);
    assert.equal(entrar.headers.get("location"), "/#/app/create-image");
    assert.equal((await fetch(`${local.base}/api/cotizaciones`)).status, 200, "the one owner of a studio on their own machine");
  } finally { stop(local.proc); }
  const pod = await start({ FREEFIELD_OUT: mkdtempSync(join(tmpdir(), "xl-puerta-pod-")), FREEFIELD_PASSCODE: "secreto" });
  try {
    for (const path of ["/", "/cotizar", "/entrar"]) {
      const r = await fetch(`${pod.base}${path}`, { redirect: "manual" });
      assert.equal(r.status, 401, path);
      assert.match(await r.text(), /Código de acceso/, `${path} is the passcode door`);
    }
  } finally { stop(pod.proc); }
});
