// SOMI XL accounts: Supabase Auth at the door, in place of the shared passcode, on the hosted studio (xl.somi.city).
// Two ways in, both through Supabase: a magic link by email, and Google. On only when configured:
//   SUPABASE_URL            https://<project>.supabase.co
//   SUPABASE_ANON_KEY       the project's publishable (anon) key. Public by design, but it stays in the Modal secret.
//   SUPABASE_JWT_SECRET     only for a project still signing tokens with the legacy shared secret (HS256). Projects
//                           on asymmetric signing keys (ES256, RS256) need nothing: the keys are read from JWKS.
//   XL_SITE_URL             where the studio is reached (https://xl.somi.city): the links Supabase sends come back
//                           here. Without it the request's own host is used, which behind the Vercel rewrite is wrong.
// Without SUPABASE_URL nothing here runs, and the studio is guarded as before (server/guard.ts: none locally, the
// passcode on a pod of your own).
//
// No supabase-js: this server has no build step and two dependencies, and what it needs from Supabase Auth is six
// HTTP calls. The browser never holds a token where a script can read it: the server runs the PKCE flow itself and
// keeps the session in two HttpOnly cookies, xl_at (the access token, a JWT checked here on every request) and
// xl_rt (the refresh token, spent when the access token runs out).
//
// Who is an admin is decided by Supabase, never by the browser: `app_metadata.xl_admin` is true in the access token.
// Only the service role can write app_metadata, so a user cannot make themselves one. Somi sets it once with the
// SQL in docs/somi/accounts.md. A per-user daily allowance can be set the same way, `app_metadata.xl_runs_per_day`.
import { createHash, createHmac, createPublicKey, randomBytes, timingSafeEqual, verify, type KeyObject } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { parseCookies } from "./guard.ts";
import { authDoor } from "./somi-door.ts";
import { clearLanding, landing } from "./somi-puerta.ts";

export type Account = {
  /** Supabase's user id (a UUID): the owner of this person's runs in the history */
  id: string;
  email: string;
  admin: boolean;
  /** app_metadata.xl_runs_per_day, when Somi gave this person their own allowance */
  runsPerDay?: number;
  provider: string;
};

export type AuthOptions = {
  url: string;
  anonKey: string;
  jwtSecret?: string;
  siteUrl?: string;
  fetch?: typeof fetch;
  now?: () => number;
};

type Tokens = { access_token: string; refresh_token: string; expires_in?: number };
type Claims = {
  sub?: string; email?: string; exp?: number; aud?: string | string[]; iss?: string; role?: string; is_anonymous?: boolean;
  app_metadata?: { provider?: string; xl_admin?: unknown; xl_runs_per_day?: unknown };
};

const AT = "xl_at";
const RT = "xl_rt";
const PKCE = "xl_pkce";
const MONTH = 60 * 60 * 24 * 30;
const OTP_TYPES = new Set(["email", "magiclink", "signup", "invite"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** What the visitor reads when something on the way in went wrong. Spanish: the door is for clients. */
export const SAY = {
  expired: "El enlace venció o ya se usó. Pide uno nuevo.",
  otherBrowser: "Abre el enlace en el mismo navegador donde lo pediste, o pide uno nuevo aquí.",
  tooMany: "Pediste varios enlaces seguidos. Espera un minuto y vuelve a intentarlo.",
  badEmail: "Escribe un correo válido.",
  failed: "No pudimos completar la entrada. Intenta de nuevo.",
  denied: "Cancelaste la entrada con Google.",
} as const;

export class SupabaseAuth {
  readonly url: string;
  private readonly anonKey: string;
  private readonly jwtSecret?: string;
  private readonly siteUrl?: string;
  private readonly fetch: typeof fetch;
  private readonly now: () => number;
  private jwks: { at: number; keys: Map<string, KeyObject> } | null = null;
  private jwksTried = 0;
  /** one refresh per refresh token at a time: a page load sends several requests with the same expired token */
  private refreshing = new Map<string, { at: number; done: Promise<Tokens | null | "unreachable"> }>();

  constructor(opts: AuthOptions) {
    this.url = opts.url.replace(/\/+$/, "");
    this.anonKey = opts.anonKey;
    this.jwtSecret = opts.jwtSecret || undefined;
    this.siteUrl = opts.siteUrl?.replace(/\/+$/, "") || undefined;
    this.fetch = opts.fetch ?? fetch;
    this.now = opts.now ?? Date.now;
  }

  static fromEnv(env: NodeJS.ProcessEnv = process.env): SupabaseAuth | null {
    const url = env.SUPABASE_URL?.trim();
    if (!url) return null;
    const anonKey = env.SUPABASE_ANON_KEY?.trim();
    if (!anonKey) throw new Error("SUPABASE_URL is set but SUPABASE_ANON_KEY is not: the door cannot reach Supabase Auth");
    return new SupabaseAuth({ url, anonKey, jwtSecret: env.SUPABASE_JWT_SECRET?.trim(), siteUrl: env.XL_SITE_URL?.trim() });
  }

  /**
   * Who is asking: their account, or none. Spends the refresh token when the access token has run out, and hands
   * back the cookies that carry the new pair (or that clear a dead session) for the caller to send.
   */
  async session(req: IncomingMessage): Promise<{ account: Account | null; cookies: string[] }> {
    const c = parseCookies(req.headers.cookie);
    const secure = isSecure(req);
    const at = c[AT] ? await this.verify(c[AT]) : null;
    if (at && at.ok) return { account: toAccount(at.claims), cookies: [] };
    if (!c[RT]) return { account: null, cookies: c[AT] ? clear(secure) : [] };
    const fresh = await this.refresh(c[RT]);
    // Supabase refused the refresh token: the session is over. Supabase could not be reached: keep the cookies, so
    // a moment's outage asks nobody to sign in again once it passes.
    if (fresh === "unreachable") return { account: null, cookies: [] };
    if (!fresh) return { account: null, cookies: clear(secure) };
    const checked = await this.verify(fresh.access_token);
    if (!checked.ok) return { account: null, cookies: clear(secure) };
    return { account: toAccount(checked.claims), cookies: sessionCookies(fresh, secure) };
  }

  /**
   * The /auth/* routes, which work before anyone is signed in. Answers and returns true for those; false for
   * anything else, which the caller handles.
   *   GET  /auth/google      → Supabase → Google → /auth/callback
   *   POST /auth/email       form field "email": Supabase sends the magic link, the door says to check the inbox
   *   GET  /auth/callback    ?code= (PKCE: Google, and the default magic link) or ?token_hash=&type= (the email
   *                          template in docs/somi/accounts.md, which also works on another device)
   *   POST /auth/logout      ends the session here and at Supabase
   */
  async route(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
    const path = url.pathname.replace(/\/+$/, "");
    const method = (req.method ?? "GET").toUpperCase();
    const secure = isSecure(req);
    const back = `${this.site(req)}/auth/callback`;
    if (path === "/auth/google" && method === "GET") {
      const { verifier, challenge } = pkce();
      const to = new URL(`${this.url}/auth/v1/authorize`);
      to.searchParams.set("provider", "google");
      to.searchParams.set("redirect_to", back);
      to.searchParams.set("code_challenge", challenge);
      to.searchParams.set("code_challenge_method", "s256");
      res.writeHead(303, { location: to.toString(), "set-cookie": pkceCookie(verifier, secure), "cache-control": "no-store" });
      res.end();
      return true;
    }
    if (path === "/auth/email" && method === "POST") {
      const email = (await formField(req, "email")).trim().toLowerCase();
      if (!EMAIL.test(email) || email.length > 254) return door(res, 400, { error: SAY.badEmail, email });
      const { verifier, challenge } = pkce();
      const r = await this.call(`/auth/v1/otp?redirect_to=${encodeURIComponent(back)}`,
        { email, create_user: true, code_challenge: challenge, code_challenge_method: "s256" });
      if (!r.ok) {
        console.error(`[auth] magic link for a visitor: Supabase answered ${r.status} ${r.text.slice(0, 200)}`);
        return door(res, r.status === 429 ? 429 : 502, { error: r.status === 429 ? SAY.tooMany : SAY.failed, email });
      }
      return door(res, 200, { sent: email }, [pkceCookie(verifier, secure)]);
    }
    if (path === "/auth/callback" && (method === "GET" || method === "POST")) {
      // GET is what the email link and Supabase's redirects open; POST is the tap on the page an email link shows
      const p = method === "POST" ? await formFields(req) : url.searchParams;
      if (p.get("error")) {
        const why = p.get("error") === "access_denied" && !/otp|expired|link/i.test(p.get("error_code") ?? p.get("error_description") ?? "")
          ? SAY.denied : SAY.expired;
        return door(res, 401, { error: why });
      }
      let tokens: Tokens | null = null;
      const done = [clearPkce(secure)];
      if (p.get("token_hash")) {
        const type = p.get("type") ?? "email";
        if (!OTP_TYPES.has(type)) return door(res, 400, { error: SAY.expired }, done);
        // opening the link only shows the button: a mail app's preview must not spend the one-use link
        if (method === "GET") return door(res, 200, { confirm: { token_hash: p.get("token_hash")!, type } });
        const r = await this.call("/auth/v1/verify", { type, token_hash: p.get("token_hash") });
        if (!r.ok) {
          console.error(`[auth] email link (${type}) refused: Supabase answered ${r.status} ${r.text.slice(0, 200)}`);
          return door(res, 401, { error: SAY.expired }, done);
        }
        tokens = r.json as Tokens;
      } else if (p.get("code")) {
        const verifier = parseCookies(req.headers.cookie)[PKCE];
        if (!verifier) return door(res, 401, { error: SAY.otherBrowser }, done);
        const r = await this.call("/auth/v1/token?grant_type=pkce", { auth_code: p.get("code"), code_verifier: verifier });
        if (!r.ok) {
          console.error(`[auth] sign-in code refused: Supabase answered ${r.status} ${r.text.slice(0, 200)}`);
          return door(res, 401, { error: SAY.expired }, done);
        }
        tokens = r.json as Tokens;
      } else {
        return door(res, 400, { error: SAY.expired }, done);
      }
      const checked = tokens?.access_token && tokens.refresh_token ? await this.verify(tokens.access_token) : null;
      if (!checked?.ok) return door(res, 401, { error: SAY.failed }, done);
      // where /entrar?para= asked to land (server/somi-puerta.ts: an allowlisted studio route, else /), said once
      res.writeHead(303, { location: landing(req.headers.cookie), "set-cookie": [...sessionCookies(tokens!, secure), ...done, clearLanding(secure)],
        "cache-control": "no-store" });
      res.end();
      return true;
    }
    if (path === "/auth/logout" && method === "POST") {
      const at = parseCookies(req.headers.cookie)[AT];
      if (at) await this.call("/auth/v1/logout?scope=local", undefined, at).catch(() => undefined);
      res.writeHead(303, { location: "/", "set-cookie": clear(secure), "cache-control": "no-store" });
      res.end();
      return true;
    }
    if (path.startsWith("/auth/")) {
      res.writeHead(404, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "not found" }));
      return true;
    }
    return false;
  }

  /** The base the links Supabase sends come back to: XL_SITE_URL, else the request's own scheme and host. */
  site(req: IncomingMessage): string {
    if (this.siteUrl) return this.siteUrl;
    const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
    const host = one(req.headers["x-forwarded-host"]) || one(req.headers.host);
    return `${isSecure(req) ? "https" : "http"}://${host}`;
  }

  /** A token Supabase signed for a signed-in (not anonymous) user of this project, not yet expired. */
  async verify(token: string): Promise<{ ok: true; claims: Claims } | { ok: false; why: string }> {
    const parts = token.split(".");
    if (parts.length !== 3) return { ok: false, why: "malformed" };
    let header: { alg?: string; kid?: string };
    let claims: Claims;
    try {
      header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf-8"));
      claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
    } catch {
      return { ok: false, why: "malformed" };
    }
    const data = Buffer.from(`${parts[0]}.${parts[1]}`);
    const sig = Buffer.from(parts[2], "base64url");
    let good = false;
    if (header.alg === "HS256") {
      if (!this.jwtSecret) return { ok: false, why: "HS256 token, but SUPABASE_JWT_SECRET is not set" };
      const want = createHmac("sha256", this.jwtSecret).update(data).digest();
      good = want.length === sig.length && timingSafeEqual(want, sig);
    } else if (header.alg === "ES256" || header.alg === "RS256") {
      const key = await this.key(header.kid);
      if (!key) return { ok: false, why: "unknown signing key" };
      try {
        good = header.alg === "ES256"
          ? verify("sha256", data, { key, dsaEncoding: "ieee-p1363" }, sig)
          : verify("sha256", data, key, sig);
      } catch {
        good = false;
      }
    } else {
      return { ok: false, why: `algorithm ${header.alg} is not accepted` };
    }
    if (!good) return { ok: false, why: "bad signature" };
    const nowS = Math.floor(this.now() / 1000);
    if (typeof claims.exp !== "number" || claims.exp <= nowS) return { ok: false, why: "expired" };
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!aud.includes("authenticated") || claims.role !== "authenticated") return { ok: false, why: "not a signed-in user" };
    if (claims.iss && claims.iss !== `${this.url}/auth/v1`) return { ok: false, why: "another project's token" };
    if (claims.is_anonymous || !claims.sub || !claims.email) return { ok: false, why: "no user" };
    return { ok: true, claims };
  }

  private async key(kid: string | undefined): Promise<KeyObject | null> {
    const fresh = this.jwks && this.now() - this.jwks.at < 10 * 60 * 1000;
    if (fresh && kid && this.jwks!.keys.has(kid)) return this.jwks!.keys.get(kid)!;
    // a key we do not know: fetch the set again, but not more than once a minute whatever tokens arrive
    if (!fresh || this.now() - this.jwksTried > 60 * 1000) {
      this.jwksTried = this.now();
      try {
        const r = await this.fetch(`${this.url}/auth/v1/.well-known/jwks.json`, { headers: { apikey: this.anonKey },
          signal: AbortSignal.timeout(8000) });
        if (r.ok) {
          const body = (await r.json()) as { keys?: (Record<string, unknown> & { kid?: string })[] };
          const keys = new Map<string, KeyObject>();
          for (const jwk of body.keys ?? []) {
            try { if (jwk.kid) keys.set(jwk.kid, createPublicKey({ key: jwk as never, format: "jwk" })); } catch { /* skip */ }
          }
          this.jwks = { at: this.now(), keys };
        }
      } catch (e) {
        console.error(`[auth] could not read the signing keys: ${(e as Error).message}`);
      }
    }
    if (!this.jwks) return null;
    if (kid) return this.jwks.keys.get(kid) ?? null;
    return this.jwks.keys.size === 1 ? [...this.jwks.keys.values()][0] : null;
  }

  private refresh(refreshToken: string): Promise<Tokens | null | "unreachable"> {
    const now = this.now();
    for (const [k, v] of this.refreshing) if (now - v.at > 10_000) this.refreshing.delete(k);
    const known = this.refreshing.get(refreshToken);
    if (known) return known.done;
    const done = this.call("/auth/v1/token?grant_type=refresh_token", { refresh_token: refreshToken })
      .then((r) => {
        if (r.ok && (r.json as Tokens)?.access_token) return r.json as Tokens;
        return r.status === 0 || r.status >= 500 ? "unreachable" as const : null;
      })
      .catch(() => "unreachable" as const);
    this.refreshing.set(refreshToken, { at: now, done });
    return done;
  }

  private async call(path: string, body?: unknown, bearer?: string): Promise<{ ok: boolean; status: number; json: unknown; text: string }> {
    const headers: Record<string, string> = { apikey: this.anonKey, "content-type": "application/json" };
    if (bearer) headers.authorization = `Bearer ${bearer}`;
    try {
      const r = await this.fetch(`${this.url}${path}`, { method: "POST", headers, body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(15000) });
      const text = await r.text();
      let json: unknown = null;
      try { json = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
      return { ok: r.ok, status: r.status, json, text };
    } catch (e) {
      return { ok: false, status: 0, json: null, text: (e as Error).message };
    }
  }
}

function toAccount(c: Claims): Account {
  const meta = c.app_metadata ?? {};
  const n = meta.xl_runs_per_day;
  return {
    id: c.sub!, email: c.email!, admin: meta.xl_admin === true, provider: String(meta.provider ?? "email"),
    ...(typeof n === "number" && Number.isInteger(n) && n >= 0 ? { runsPerDay: n } : {}),
  };
}

function pkce(): { verifier: string; challenge: string } {
  const verifier = randomBytes(48).toString("base64url");
  return { verifier, challenge: createHash("sha256").update(verifier).digest("base64url") };
}

/**
 * Cookies need Secure everywhere but plain http: localhost during development, where browsers would accept it anyway,
 * and nothing else, because Modal and Vercel end TLS in front of the container.
 */
export function isSecure(req: IncomingMessage): boolean {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  if ((req.socket as { encrypted?: boolean } | undefined)?.encrypted) return true;
  const proto = one(req.headers["x-forwarded-proto"]);
  if (proto) return /https/i.test(proto);
  const host = one(req.headers.host).toLowerCase();
  return !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

const attrs = (secure: boolean, maxAge: number, path = "/") =>
  `Path=${path}; HttpOnly; ${secure ? "Secure; " : ""}SameSite=Lax; Max-Age=${maxAge}`;

function sessionCookies(t: Tokens, secure: boolean): string[] {
  // both live as long as the refresh token may: an expired access token is still how we know to refresh
  return [`${AT}=${t.access_token}; ${attrs(secure, MONTH)}`, `${RT}=${t.refresh_token}; ${attrs(secure, MONTH)}`];
}

function clear(secure: boolean): string[] {
  return [`${AT}=; ${attrs(secure, 0)}`, `${RT}=; ${attrs(secure, 0)}`];
}

// SameSite=Lax: the verifier must come back on the top-level GET from Supabase's redirect. An hour, as long as a
// magic link lives.
const pkceCookie = (v: string, secure: boolean) => `${PKCE}=${v}; ${attrs(secure, 3600, "/auth")}`;
const clearPkce = (secure: boolean) => `${PKCE}=; ${attrs(secure, 0, "/auth")}`;

function door(res: ServerResponse, status: number, state: Parameters<typeof authDoor>[0], cookies: string[] = []): true {
  res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store",
    ...(cookies.length ? { "set-cookie": cookies } : {}) });
  res.end(authDoor(state));
  return true;
}

/** Every field of a small urlencoded form. */
async function formFields(req: IncomingMessage): Promise<URLSearchParams> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > 8192) break;
    chunks.push(chunk as Buffer);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString("utf-8"));
}

async function formField(req: IncomingMessage, name: string): Promise<string> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > 8192) break;   // an email address, not an upload
    chunks.push(chunk as Buffer);
  }
  const body = Buffer.concat(chunks).toString("utf-8");
  const type = String(req.headers["content-type"] ?? "");
  if (type.includes("application/json")) {
    try { return String((JSON.parse(body) as Record<string, unknown>)[name] ?? ""); } catch { return ""; }
  }
  return new URLSearchParams(body).get(name) ?? "";
}
