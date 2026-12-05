// SOMI XL accounts: the token check, the way in and out, per-account limits and history, the admin flag, and the
// payment stub. Supabase Auth is played by a small fake (its six endpoints and its JWKS), and the real server.ts is
// started against it, so what is tested is what xl.somi.city runs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHash, createHmac, generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SupabaseAuth } from "../server/somi-auth.ts";
import { NoBilling, Usage, BillingUnavailable } from "../server/somi-accounts.ts";
import { authDoor } from "../server/somi-door.ts";
import type { Account } from "../server/somi-auth.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const KID = "test-key-1";

function jwt(claims: Record<string, unknown>, opts: { key?: KeyObject; kid?: string; alg?: string; secret?: string } = {}): string {
  const alg = opts.alg ?? "ES256";
  const h = Buffer.from(JSON.stringify({ alg, kid: opts.kid ?? KID, typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const data = `${h}.${p}`;
  const sig = alg === "HS256" ? createHmac("sha256", opts.secret!).update(data).digest()
    : alg === "none" ? Buffer.alloc(0)
    : sign("sha256", Buffer.from(data), { key: opts.key ?? privateKey, dsaEncoding: "ieee-p1363" });
  return `${data}.${sig.toString("base64url")}`;
}

// ---- the fake Supabase Auth ----
type User = { id: string; email: string; app_metadata?: Record<string, unknown> };
let SB = "";
const calls: { path: string; query: URLSearchParams; body: Record<string, string> }[] = [];
const codes = new Map<string, { challenge: string; user: User }>();
const refreshTokens = new Map<string, User>();
let nextOtpUser: User = { id: "u-client", email: "cliente@example.com" };
let lifetime = 3600;

function claimsFor(u: User, extra: Record<string, unknown> = {}) {
  return { sub: u.id, email: u.email, aud: "authenticated", role: "authenticated", iss: `${SB}/auth/v1`,
    exp: Math.floor(Date.now() / 1000) + lifetime, app_metadata: { provider: "email", ...(u.app_metadata ?? {}) }, ...extra };
}
function tokensFor(u: User) {
  const rt = `rt-${Math.random().toString(36).slice(2)}`;
  refreshTokens.set(rt, u);
  return { access_token: jwt(claimsFor(u)), refresh_token: rt, expires_in: lifetime, token_type: "bearer" };
}

let fake: Server;
before(async () => {
  fake = createServer(async (req, res) => {
    const url = new URL(req.url!, "http://x");
    let raw = "";
    for await (const c of req) raw += c;
    const body = raw ? JSON.parse(raw) : {};
    calls.push({ path: url.pathname, query: url.searchParams, body });
    const json = (status: number, b: unknown) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(b)); };
    if (req.headers.apikey !== "anon-key") return json(401, { msg: "no apikey" });
    if (url.pathname === "/auth/v1/.well-known/jwks.json") {
      return json(200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: KID, alg: "ES256", use: "sig" }] });
    }
    if (url.pathname === "/auth/v1/otp") {
      if (body.email.startsWith("rate")) return json(429, { msg: "email rate limit exceeded" });
      const code = `code-${Math.random().toString(36).slice(2)}`;
      codes.set(code, { challenge: body.code_challenge, user: nextOtpUser });
      return json(200, {});
    }
    if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "pkce") {
      const c = codes.get(body.auth_code);
      const ok = c && createHash("sha256").update(body.code_verifier).digest("base64url") === c.challenge;
      if (!ok) return json(400, { msg: "invalid flow state" });
      codes.delete(body.auth_code);
      return json(200, tokensFor(c!.user));
    }
    if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "refresh_token") {
      const u = refreshTokens.get(body.refresh_token);
      if (!u) return json(400, { msg: "Invalid Refresh Token" });
      refreshTokens.delete(body.refresh_token);
      return json(200, tokensFor(u));
    }
    if (url.pathname === "/auth/v1/verify") {
      if (body.token_hash !== "good-hash") return json(403, { msg: "Email link is invalid or has expired" });
      return json(200, tokensFor({ id: "u-hash", email: "otro@example.com" }));
    }
    if (url.pathname === "/auth/v1/logout") { res.writeHead(204); return res.end(); }
    json(404, {});
  });
  await new Promise<void>((r) => fake.listen(0, "127.0.0.1", r));
  SB = `http://127.0.0.1:${(fake.address() as AddressInfo).port}`;
});
after(() => fake.close());

// ---- the token check ----
test("a token is accepted only when this project signed it for a signed-in user, and it has not expired", async () => {
  const auth = new SupabaseAuth({ url: SB, anonKey: "anon-key" });
  const u = { id: "u1", email: "a@example.com" };
  assert.equal((await auth.verify(jwt(claimsFor(u)))).ok, true);
  const bad = async (t: string) => { const r = await auth.verify(t); assert.equal(r.ok, false); return (r as { why: string }).why; };
  assert.match(await bad(jwt(claimsFor(u, { exp: Math.floor(Date.now() / 1000) - 5 }))), /expired/);
  assert.match(await bad(jwt(claimsFor(u, { aud: "anon", role: "anon" }))), /not a signed-in user/);
  assert.match(await bad(jwt(claimsFor(u, { is_anonymous: true }))), /no user/);
  assert.match(await bad(jwt(claimsFor(u, { iss: "https://other.supabase.co/auth/v1" }))), /another project/);
  const other = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
  assert.match(await bad(jwt(claimsFor(u), { key: other })), /bad signature/);
  assert.match(await bad(jwt(claimsFor(u), { kid: "unknown" })), /unknown signing key/);
  assert.match(await bad(jwt(claimsFor(u), { alg: "none" })), /not accepted/);
  const t = jwt(claimsFor(u)).split(".");
  const forged = Buffer.from(JSON.stringify({ ...claimsFor(u), app_metadata: { xl_admin: true } })).toString("base64url");
  assert.match(await bad(`${t[0]}.${forged}.${t[2]}`), /bad signature/, "an admin flag written by the browser is refused");
  assert.match(await bad("not-a-token"), /malformed/);
});

test("a legacy project signs with the shared secret (HS256), and only with SUPABASE_JWT_SECRET set", async () => {
  const claims = claimsFor({ id: "u1", email: "a@example.com" });
  const token = jwt(claims, { alg: "HS256", secret: "legacy-secret" });
  assert.equal((await new SupabaseAuth({ url: SB, anonKey: "anon-key", jwtSecret: "legacy-secret" }).verify(token)).ok, true);
  assert.equal((await new SupabaseAuth({ url: SB, anonKey: "anon-key", jwtSecret: "another" }).verify(token)).ok, false);
  assert.equal((await new SupabaseAuth({ url: SB, anonKey: "anon-key" }).verify(token)).ok, false);
});

test("Supabase out of reach during a refresh keeps the session's cookies; a refused refresh token clears them", async () => {
  const expired = jwt(claimsFor({ id: "u1", email: "a@example.com" }, { exp: Math.floor(Date.now() / 1000) - 5 }));
  const req = (rt: string) => ({ headers: { host: "xl.somi.city", "x-forwarded-proto": "https", cookie: `xl_at=${expired}; xl_rt=${rt}` },
    socket: {} }) as unknown as import("node:http").IncomingMessage;
  const down = new SupabaseAuth({ url: "http://127.0.0.1:9", anonKey: "anon-key" });
  assert.deepEqual(await down.session(req("rt-any")), { account: null, cookies: [] });
  const up = new SupabaseAuth({ url: SB, anonKey: "anon-key" });
  const refused = await up.session(req("rt-never-issued"));
  assert.equal(refused.account, null);
  assert.ok(refused.cookies.length === 2 && refused.cookies.every((c) => /Max-Age=0/.test(c) && /Secure/.test(c)));
});

test("accounts are off without SUPABASE_URL, and refuse to start half configured", () => {
  assert.equal(SupabaseAuth.fromEnv({}), null);
  assert.throws(() => SupabaseAuth.fromEnv({ SUPABASE_URL: SB }), /SUPABASE_ANON_KEY/);
  assert.ok(SupabaseAuth.fromEnv({ SUPABASE_URL: SB, SUPABASE_ANON_KEY: "k" }));
});

// ---- limits and the payment stub ----
const acct = (o: Partial<Account> = {}): Account => ({ id: "u1", email: "a@example.com", admin: false, provider: "email", ...o });

test("each account gets its own runs a day; an admin none; Somi can give one account its own allowance", () => {
  const dir = mkdtempSync(join(tmpdir(), "xl-usage-"));
  const file = join(dir, "usage.json");
  let now = new Date("2026-11-28T23:50:00Z");
  const billing = new NoBilling(2);
  const usage = new Usage(file, () => now);
  const a = acct(), b = acct({ id: "u2", email: "b@example.com" });
  const plan = billing.plan(a);
  assert.deepEqual(plan, { id: "free", name: "Gratis", runsPerDay: 2 });
  usage.record(a); usage.record(a);
  assert.match(usage.refuse(a, plan)!, /Ya usaste tus 2 corridas de hoy/);
  assert.equal(usage.refuse(b, billing.plan(b)), null, "another account is not touched by the first one's runs");
  assert.deepEqual(usage.status(a, plan), { runs_today: 2, runs_per_day: 2, runs_left: 0 });
  const admin = acct({ id: "somi", email: "somi@example.com", admin: true });
  assert.equal(billing.plan(admin).runsPerDay, null);
  for (let i = 0; i < 10; i++) usage.record(admin);
  assert.equal(usage.refuse(admin, billing.plan(admin)), null);
  assert.deepEqual(billing.plan(acct({ runsPerDay: 50 })), { id: "custom", name: "Personalizado", runsPerDay: 50 });
  assert.match(usage.refuse(acct({ id: "u9", runsPerDay: 0 }), billing.plan(acct({ runsPerDay: 0 })))!, /todavía no tiene corridas/);
  assert.equal(new Usage(file, () => now).runsToday("u1"), 2, "the count survives a restart");
  assert.deepEqual(usage.today().accounts.map((x) => [x.email, x.runs]), [["somi@example.com", 10], ["a@example.com", 2]]);
  assert.equal(usage.today().runs, 12);
  now = new Date("2026-11-29T00:00:01Z");
  assert.equal(usage.refuse(a, plan), null, "a new UTC day");
});

test("payments have no provider yet: checkout says so, in Spanish", async () => {
  const billing = new NoBilling();
  assert.equal(billing.provider, null);
  await assert.rejects(billing.checkout(acct(), "pro"), (e) => e instanceof BillingUnavailable && /pagos todavía no están disponibles/i.test(e.message));
});

test("the door keeps the card, offers Google and the email link, and escapes what it repeats", () => {
  const html = authDoor();
  assert.match(html, /<html lang="es">/);
  assert.match(html, /class="card"/);
  assert.match(html, /href="\/auth\/google"[^>]*>.*Continuar con Google/s);
  assert.match(html, /<form method="post" action="\/auth\/email">/);
  assert.match(html, /Hecho por/);
  assert.doesNotMatch(html, /Código de acceso/);
  const sent = authDoor({ sent: "<script>x</script>@example.com" });
  assert.match(sent, /Revisa tu correo/);
  assert.match(sent, /&lt;script&gt;x&lt;\/script&gt;@example\.com/);
  assert.doesNotMatch(sent, /<script>x<\/script>/);
  assert.match(authDoor({ error: "El enlace venció" }), /role="alert">El enlace venció</);
});

// ---- the real server, end to end ----
let studio: ChildProcess;
let BASE = "";
let OUT = "";

async function freePort(): Promise<number> {
  const s = createServer();
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  const p = (s.address() as AddressInfo).port;
  await new Promise((r) => s.close(r));
  return p;
}

before(async () => {
  OUT = mkdtempSync(join(tmpdir(), "xl-accounts-"));
  const port = await freePort();
  BASE = `http://127.0.0.1:${port}`;
  studio = spawn(process.execPath, ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", "server/server.ts"], {
    cwd: ROOT, stdio: ["ignore", "pipe", "pipe"],
    env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, PORT: String(port), FREEFIELD_OUT: OUT,
      SUPABASE_URL: SB, SUPABASE_ANON_KEY: "anon-key", XL_RUNS_PER_DAY: "1", FREEFIELD_PASSCODE: "ignored-when-accounts-are-on" },
  });
  let log = "";
  await new Promise<void>((ok, fail) => {
    const t = setTimeout(() => fail(new Error(`the studio did not start:\n${log}`)), 30000);
    const on = (d: Buffer) => { log += d; if (log.includes("SOMI XL on")) { clearTimeout(t); ok(); } };
    studio.stdout!.on("data", on);
    studio.stderr!.on("data", (d) => { log += d; });
    studio.on("exit", (c) => { clearTimeout(t); fail(new Error(`the studio exited (${c}):\n${log}`)); });
  });
  assert.match(log, /accounts \(Supabase Auth\)/);
});
after(() => { studio?.removeAllListeners("exit"); studio?.kill(); });

const get = (path: string, cookie = "", init: RequestInit = {}) =>
  fetch(`${BASE}${path}`, { redirect: "manual", ...init, headers: { cookie, ...(init.headers ?? {}) } });
const setCookies = (r: Response) => r.headers.getSetCookie();
const jar = (list: string[]) => list.map((c) => c.split(";")[0]).filter((c) => !c.endsWith("=")).join("; ");

/** Ask for a magic link and follow it in the same browser, as a person would: the cookies they end up with. */
async function signInByEmail(email: string, user: User): Promise<string> {
  nextOtpUser = user;
  const asked = await get("/auth/email", "", { method: "POST", body: new URLSearchParams({ email }),
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  assert.equal(asked.status, 200);
  assert.match(await asked.text(), /Revisa tu correo/);
  const pkce = jar(setCookies(asked));
  assert.match(pkce, /^xl_pkce=/);
  const code = [...codes.keys()].at(-1)!;
  const back = await get(`/auth/callback?code=${code}`, pkce);
  assert.equal(back.status, 303);
  assert.equal(back.headers.get("location"), "/");
  assert.ok(setCookies(back).every((c) => /HttpOnly; SameSite=Lax/.test(c)), "no script can read the session");
  return jar(setCookies(back));
}

test("without a session every page is the door and every API call is 401; the passcode no longer opens it", async () => {
  // / is the front door's template gallery for whoever is not signed in (server/somi-puerta.ts, test/somi-puerta.test.ts)
  const home = await get("/");
  assert.equal(home.status, 200);
  assert.match(await home.text(), /SOMI XL: plantillas web, imágenes y video con IA/);
  const page = await get("/index.html");
  assert.equal(page.status, 401);
  assert.match(await page.text(), /Continuar con Google/);
  assert.match(await (await get("/entrar")).text(), /Continuar con Google/);
  assert.equal((await get("/api/apps")).status, 401);
  const key = await get("/?key=ignored-when-accounts-are-on");
  assert.ok(!key.headers.getSetCookie().some((c) => c.startsWith("ff_key=")), "the passcode sets nothing");
  assert.match(await key.text(), /SOMI XL: plantillas web, imágenes y video con IA/);
  assert.equal((await get("/brand/xl-icono-midnight.svg")).status, 401);
});

test("with accounts on, /herramientas alone is public: no session, no door, and its invite leads to the door", async () => {
  for (const path of ["/herramientas", "/herramientas/quitar-fondo", "/herramientas/mejorar-foto", "/herramientas/ampliar-imagen"]) {
    const r = await get(path);
    assert.equal(r.status, 200, path);
    const html = await r.text();
    assert.ok(!/Continuar con Google/.test(html), `${path} is not the door`);
    if (path !== "/herramientas") assert.match(html, /<a class="go" href="\/">Crea tu cuenta<\/a>/);
  }
  const reto = await get("/herramientas/api/reto");
  assert.equal(reto.status, 200);
  assert.equal((await reto.json() as { left: number }).left, 3);
  assert.equal((await get("/robots.txt")).status, 200);
  assert.equal((await get("/sitemap.xml")).status, 200);
  // the studio around them stays shut: the history the free runs land in, their raw API, and anything near the name
  assert.equal((await get("/api/history")).status, 401);
  assert.equal((await get("/herramientas-falsas")).status, 401);
  assert.equal((await get("/herramientas/api/resultado/x")).status, 404, "a result is the browser's own, never a way in");
});

test("Google: the studio starts PKCE and sends the browser to Supabase with the way back", async () => {
  const r = await get("/auth/google");
  assert.equal(r.status, 303);
  const to = new URL(r.headers.get("location")!);
  assert.equal(`${to.origin}${to.pathname}`, `${SB}/auth/v1/authorize`);
  assert.equal(to.searchParams.get("provider"), "google");
  assert.equal(to.searchParams.get("redirect_to"), `${BASE}/auth/callback`);
  assert.equal(to.searchParams.get("code_challenge_method"), "s256");
  const verifier = setCookies(r).find((c) => c.startsWith("xl_pkce="))!;
  assert.match(verifier, /Path=\/auth; HttpOnly; SameSite=Lax/);
  const v = verifier.split(";")[0].slice("xl_pkce=".length);
  assert.equal(createHash("sha256").update(v).digest("base64url"), to.searchParams.get("code_challenge"));
});

test("the magic link signs in, the session survives, and the tokens stay out of reach of scripts", async () => {
  const cookies = await signInByEmail("Cliente@Example.com ", { id: "u-client", email: "cliente@example.com" });
  const otp = calls.filter((c) => c.path === "/auth/v1/otp").at(-1)!;
  assert.equal(otp.body.email, "cliente@example.com");
  assert.equal(otp.query.get("redirect_to"), `${BASE}/auth/callback`);
  assert.match(cookies, /xl_at=.*xl_rt=/);
  const me = await (await get("/api/account", cookies)).json();
  assert.deepEqual({ ...me }, { email: "cliente@example.com", admin: false, provider: "email", plan: { id: "free", name: "Gratis" },
    runs_today: 0, runs_per_day: 1, runs_left: 1, billing: { available: false } });
  assert.equal((await get("/", cookies)).status, 200);
});

test("a link opened in another browser, an expired one, and a refused email each get a plain answer", async () => {
  nextOtpUser = { id: "u-x", email: "x@example.com" };
  await get("/auth/email", "", { method: "POST", body: new URLSearchParams({ email: "x@example.com" }),
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  const code = [...codes.keys()].at(-1)!;
  const elsewhere = await get(`/auth/callback?code=${code}`);
  assert.equal(elsewhere.status, 401);
  assert.match(await elsewhere.text(), /mismo navegador/);
  assert.match(await (await get("/auth/callback?error=access_denied&error_code=otp_expired")).text(), /venció o ya se usó/);
  assert.match(await (await get("/auth/callback", "", { method: "POST", body: new URLSearchParams({ token_hash: "wrong", type: "email" }),
    headers: { "content-type": "application/x-www-form-urlencoded" } })).text(), /venció o ya se usó/);
  const many = await get("/auth/email", "", { method: "POST", body: new URLSearchParams({ email: "rate@example.com" }),
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  assert.equal(many.status, 429);
  assert.match(await many.text(), /Espera un minuto/);
  const notEmail = await get("/auth/email", "", { method: "POST", body: new URLSearchParams({ email: "nope" }),
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  assert.equal(notEmail.status, 400);
});

test("the email template's token_hash link works without the PKCE cookie, so on another device too", async () => {
  // opening the link only shows a button, so a mail app's preview cannot spend it
  const before = calls.filter((c) => c.path === "/auth/v1/verify").length;
  const opened = await get("/auth/callback?token_hash=good-hash&type=email");
  assert.equal(opened.status, 200);
  assert.match(await opened.text(), /action="\/auth\/callback"[\s\S]*name="token_hash" value="good-hash"/);
  assert.equal(calls.filter((c) => c.path === "/auth/v1/verify").length, before, "nothing is verified on GET");
  const r = await get("/auth/callback", "", { method: "POST", body: new URLSearchParams({ token_hash: "good-hash", type: "email" }),
    headers: { "content-type": "application/x-www-form-urlencoded" } });
  assert.equal(r.status, 303);
  const me = await (await get("/api/account", jar(setCookies(r)))).json();
  assert.equal(me.email, "otro@example.com");
});

test("an expired access token is renewed with the refresh token, once, and a dead session goes back to the door", async () => {
  lifetime = 1;
  const cookies = await signInByEmail("corto@example.com", { id: "u-short", email: "corto@example.com" });
  lifetime = 3600;
  await new Promise((r) => setTimeout(r, 1100));
  const before = calls.filter((c) => c.query.get("grant_type") === "refresh_token").length;
  const [a, b] = await Promise.all([get("/api/account", cookies), get("/api/account", cookies)]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200, "two requests at once share one refresh: the refresh token is spent only once");
  assert.equal(calls.filter((c) => c.query.get("grant_type") === "refresh_token").length - before, 1);
  assert.match(jar(setCookies(a)), /xl_at=.*xl_rt=/);
  await new Promise((r) => setTimeout(r, 10200));   // past the 10 s in which one refresh is shared
  const spent = await get("/api/account", cookies);   // the old refresh token was rotated away
  assert.equal(spent.status, 401);
  assert.ok(setCookies(spent).some((c) => /^xl_at=;.*Max-Age=0/.test(c)), "the dead session's cookies are cleared");
});

test("each account sees only its own runs and has its own daily limit; Somi, the admin, sees all and has none", async () => {
  // runs written as the history keeps them, one per account: the GPU is not needed to test who sees what
  const runs = join(OUT, "history");
  const write = (id: string, owner: string) => {
    mkdirSync(join(runs, id), { recursive: true });
    writeFileSync(join(runs, id, "meta.json"), JSON.stringify({ id, app: "create-image", status: "succeeded", job: null,
      created: new Date().toISOString(), started: null, finished: null, seconds: null, total: null, values: {}, preset: null, inputs: [], outputs: [], error: null, owner }));
  };
  write("20261128-120000000-aaaa", "u-ana");
  write("20261128-120000000-bbbb", "u-beto");
  const ana = await signInByEmail("ana@example.com", { id: "u-ana", email: "ana@example.com" });
  const somi = await signInByEmail("somi@example.com", { id: "u-somi", email: "somi@example.com", app_metadata: { xl_admin: true } });
  const ids = async (c: string) => ((await (await get("/api/history", c)).json()).entries as { id: string }[]).map((e) => e.id).sort();
  assert.deepEqual(await ids(ana), ["20261128-120000000-aaaa"]);
  assert.equal((await get("/api/history/20261128-120000000-bbbb", ana)).status, 404, "another account's run does not exist for Ana");
  assert.equal((await get("/api/history/20261128-120000000-bbbb", ana, { method: "DELETE" })).status, 404);
  assert.deepEqual(await ids(somi), ["20261128-120000000-aaaa", "20261128-120000000-bbbb"]);
  const me = await (await get("/api/account", somi)).json();
  assert.equal(me.admin, true);
  assert.equal(me.runs_per_day, null);
  assert.equal((await get("/api/account/usage", ana)).status, 403);
  assert.equal((await get("/api/account/usage", somi)).status, 200);
});

test("the daily limit refuses a run with a Spanish reason; an admin is not held by it", async () => {
  // no GPU here: an accepted run is recorded and counted, then fails in the background on the missing backend
  const run = (cookie: string) => {
    const form = new FormData();
    form.set("prompt", "una silla al atardecer");
    return fetch(`${BASE}/api/apps/create-image/run`, { method: "POST", body: form, headers: { cookie } });
  };
  const cookies = await signInByEmail("limite@example.com", { id: "u-limit", email: "limite@example.com" });
  const first = await run(cookies);
  assert.equal(first.status, 202, await first.clone().text());
  assert.equal((await first.json()).owner, undefined, "the owner's id is never shown back");
  const second = await run(cookies);
  assert.equal(second.status, 429);
  assert.match((await second.json()).error, /Ya usaste tus 1 corridas de hoy/);
  const counted = JSON.parse(readFileSync(join(OUT, "usage.json"), "utf-8"));
  assert.equal(counted.users["u-limit"].runs, 1);
  const somi = await signInByEmail("somi@example.com", { id: "u-somi", email: "somi@example.com", app_metadata: { xl_admin: true } });
  assert.equal((await run(somi)).status, 202);
  assert.equal((await run(somi)).status, 202);
  const after = await (await get("/api/account", cookies)).json();
  assert.equal(after.runs_left, 0);
});

test("payments: checkout answers 501 until there is a provider", async () => {
  const cookies = await signInByEmail("pago@example.com", { id: "u-pay", email: "pago@example.com" });
  const r = await get("/api/account/checkout", cookies, { method: "POST", body: JSON.stringify({ plan: "pro" }),
    headers: { "content-type": "application/json" } });
  assert.equal(r.status, 501);
  assert.match((await r.json()).error, /pagos todavía no están disponibles/i);
});

test("signing out ends the session at Supabase and here", async () => {
  const cookies = await signInByEmail("salir@example.com", { id: "u-out", email: "salir@example.com" });
  const r = await get("/auth/logout", cookies, { method: "POST" });
  assert.equal(r.status, 303);
  assert.ok(setCookies(r).every((c) => /Max-Age=0/.test(c)));
  assert.ok(calls.some((c) => c.path === "/auth/v1/logout"));
});

test("a sign-in form posted from another site is refused", async () => {
  const r = await get("/auth/email", "", { method: "POST", body: new URLSearchParams({ email: "a@example.com" }),
    headers: { "content-type": "application/x-www-form-urlencoded", origin: "https://evil.example", "sec-fetch-site": "cross-site" } });
  assert.equal(r.status, 403);
});
