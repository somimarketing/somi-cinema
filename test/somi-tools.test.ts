import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadRegistry } from "../server/registry.ts";
import { Challenges, clientAddress, FreeQuota, freeTools, notOpen, TOOLS, zeroBits } from "../server/somi-tools.ts";

const { apps } = loadRegistry();
const byId = new Map(apps.map((a) => [a.id, a]));

test("every free tool runs an app whose models, lite copies too, are all Apache-2.0 or MIT", () => {
  assert.deepEqual(TOOLS.map((t) => t.slug), ["quitar-fondo", "mejorar-foto", "ampliar-imagen"]);
  for (const t of TOOLS) {
    const app = byId.get(t.app);
    assert.ok(app, t.app);
    assert.equal(notOpen(app), null, t.slug);
    assert.equal(app!.status, "ready", t.slug);
    for (const k of Object.keys(t.fixed)) assert.ok(app!.inputs.some((i) => i.id === k), `${t.slug}: ${k} is an input`);
  }
  assert.match(notOpen(byId.get("styles"))!, /Krea|not Apache-2.0 or MIT/, "a community licence is refused");
  assert.match(notOpen({ models: [{ file: "x", license: undefined } as never] })!, /unlicensed/);
  assert.match(notOpen({ models: [{ file: "x", license: "MIT", lite: { file: "y", license: "FLUX Kommunity License" } } as never] })!,
    /y is FLUX/, "a lite copy under another licence is refused");
});

test("each page has a Spanish title of at most 60 characters and a description of 120 to 160", () => {
  for (const t of TOOLS) {
    assert.ok(t.title.length <= 60, `${t.slug} title is ${t.title.length}`);
    assert.ok(t.description.length >= 120 && t.description.length <= 160, `${t.slug} description is ${t.description.length}`);
  }
  assert.equal(new Set(TOOLS.map((t) => t.title)).size, TOOLS.length, "no two pages share a title");
});

test("the count is per address per UTC day, has a ceiling for everyone, survives a restart and forgets addresses", () => {
  const file = join(mkdtempSync(join(tmpdir(), "ff-free-")), "free-tools.json");
  let now = new Date("2026-11-28T10:00:00Z");
  const q = new FreeQuota({ perIp: 3, perDay: 4, file, now: () => now });
  for (let i = 0; i < 3; i++) { assert.equal(q.refuse("203.0.113.7"), null); q.record("203.0.113.7"); }
  assert.equal(q.refuse("203.0.113.7"), "visitor");
  assert.equal(q.left("203.0.113.7"), 0);
  assert.equal(q.left("198.51.100.1"), 1, "the ceiling leaves one for everyone else");
  q.record("198.51.100.1");
  assert.equal(q.refuse("198.51.100.1"), "everyone");
  const saved = readFileSync(file, "utf-8");
  assert.ok(!saved.includes("203.0.113.7") && !saved.includes("198.51.100"), "no address is written down");
  const again = new FreeQuota({ perIp: 3, perDay: 4, file, now: () => now });
  assert.equal(again.refuse("203.0.113.7"), "visitor");
  now = new Date("2026-11-29T00:00:01Z");
  assert.equal(again.left("203.0.113.7"), 3);
});

test("addresses: the first forwarded hop behind a proxy, the socket locally, IPv6 by its /64", () => {
  const req = (xff: string, remote = "10.0.0.1") => ({ headers: { "x-forwarded-for": xff }, socket: { remoteAddress: remote } });
  assert.equal(clientAddress(req("203.0.113.7, 34.1.2.3"), true), "203.0.113.7");
  assert.equal(clientAddress(req("203.0.113.7"), false), "10.0.0.1", "locally the header is the visitor's own say");
  assert.equal(clientAddress(req("", "::ffff:127.0.0.1"), false), "127.0.0.1");
  assert.equal(clientAddress(req("2001:db8:abcd:12::1"), true), "2001:db8:abcd:12::/64");
  assert.equal(clientAddress(req("2001:db8:abcd:12:ffff:1:2:3"), true), "2001:db8:abcd:12::/64", "one home, one count");
  assert.equal(clientAddress(req("not an ip", ""), true), "unknown");
});

function solve(salt: string, bits: number): string {
  for (let n = 0; ; n++) if (zeroBits(createHash("sha256").update(`${salt}:${n}`).digest()) >= bits) return String(n);
}

test("the bot check: signed, timed, worked for and good once", () => {
  let now = 1_000_000;
  const c = new Challenges({ bits: 8, now: () => now });
  const { reto, salt, bits } = c.issue();
  const nonce = solve(salt, bits);
  assert.equal(c.check(reto, nonce), "too fast");
  now += 2000;
  assert.equal(c.check(undefined, nonce), "missing");
  assert.equal(c.check(reto.replace(/.$/, (x) => (x === "A" ? "B" : "A")), nonce), "forged");
  let wrong = 0;
  while (zeroBits(createHash("sha256").update(`${salt}:${wrong}`).digest()) >= bits) wrong++;
  assert.equal(c.check(reto, String(wrong)), "wrong");
  assert.equal(c.check(reto, nonce), null);
  assert.equal(c.check(reto, nonce), "used");
  const late = c.issue();
  now += 11 * 60 * 1000;
  assert.equal(c.check(late.reto, solve(late.salt, late.bits)), "expired");
  assert.equal(zeroBits(Uint8Array.from([0, 0x1f])), 11);
});

/** The handler on a real port, with a fake studio behind it. */
async function harness(opts: { pick?: "full" | "lite" | null; busy?: string | null; env?: Record<string, string> } = {}) {
  const started: { app: string; values: Record<string, unknown>; owner: string; variant: string }[] = [];
  const out = mkdtempSync(join(tmpdir(), "ff-free-h-"));
  const result = join(out, "out-0.png");
  writeFileSync(result, "png");
  const handle = freeTools({
    apps: byId,
    pick: async () => (opts.pick === undefined ? "full" : opts.pick),
    busy: () => opts.busy ?? null,
    start: (app, values, owner, variant) => { started.push({ app: app.id, values, owner, variant }); return { id: `run${started.length}` }; },
    resolve: (_app, values) => values,
    get: (id, owner) => (started.some((s, i) => `run${i + 1}` === id && s.owner === owner)
      ? { id, status: "succeeded", inputs: [{ file: "input-image.png", type: "image" }], outputs: [{ file: "out-0.png", type: "image" }],
        progress: null, queue: null, error: null } : null),
    file: (id, name, owner) => (started.some((s, i) => `run${i + 1}` === id && s.owner === owner) && name === "out-0.png" ? result : null),
    sendFile: (_req, res, file) => { res.writeHead(200, { "content-type": "image/png" }); res.end(readFileSync(file)); },
    outDir: out,
    trustForwarded: true,
    secure: () => true,
    env: { FREEFIELD_FREE_PER_IP: "3", ...opts.env },
  });
  const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const parts = new URL(req.url ?? "/", "http://x").pathname.split("/").filter(Boolean);
    if (!(await handle(req, res, parts))) { res.writeHead(401); res.end("door"); }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  return { base, started, close: () => server.close() };
}

async function submit(base: string, slug: string, opts: { ip?: string; cookie?: string; scale?: string; trap?: string; type?: string } = {}) {
  const ip = opts.ip ?? "203.0.113.7";
  const c = await (await fetch(`${base}/herramientas/api/reto`, { headers: { "x-forwarded-for": ip } })).json() as
    { reto: string; salt: string; bits: number; left: number };
  await new Promise((r) => setTimeout(r, 1600));   // the minimum time a person takes
  const form = new FormData();
  form.set("imagen", new Blob([new Uint8Array([137, 80, 78, 71])], { type: opts.type ?? "image/png" }), "foto.png");
  form.set("reto", c.reto);
  form.set("nonce", solve(c.salt, c.bits));
  if (opts.scale) form.set("escala", opts.scale);
  if (opts.trap) form.set("sitio_web", opts.trap);
  const r = await fetch(`${base}/herramientas/api/${slug}`, { method: "POST", body: form,
    headers: { "x-forwarded-for": ip, ...(opts.cookie ? { cookie: opts.cookie } : {}) } });
  return { status: r.status, body: await r.json() as Record<string, unknown>, cookie: r.headers.get("set-cookie"), before: c.left };
}

test("the pages are public, in Spanish, with their own title, description and canonical; the studio stays shut", async () => {
  const h = await harness();
  try {
    for (const t of TOOLS) {
      const r = await fetch(`${h.base}/herramientas/${t.slug}`);
      assert.equal(r.status, 200);
      const html = await r.text();
      assert.match(html, /<html lang="es">/);
      assert.ok(html.includes(`<title>${t.title.replace(/&/g, "&amp;")}</title>`), t.slug);
      assert.ok(html.includes(`<meta name="description" content="${t.description}">`), t.slug);
      assert.ok(html.includes(`<link rel="canonical" href="https://xl.somi.city/herramientas/${t.slug}">`));
      assert.ok(!/Freefield|Higgsfield/.test(html));
    }
    assert.equal((await fetch(`${h.base}/herramientas`)).status, 200);
    assert.equal((await fetch(`${h.base}/herramientas/nada`)).status, 404);
    assert.equal((await fetch(`${h.base}/`)).status, 401, "everything else is still the passcode's");
    assert.equal((await fetch(`${h.base}/api/apps`)).status, 401);
    const robots = await (await fetch(`${h.base}/robots.txt`)).text();
    assert.match(robots, /Allow: \/herramientas\nDisallow: \/\n/);
    const sitemap = await (await fetch(`${h.base}/sitemap.xml`)).text();
    for (const t of TOOLS) assert.ok(sitemap.includes(`https://xl.somi.city/herramientas/${t.slug}</loc>`));
  } finally { h.close(); }
});

test("three runs a day per address, then the account invite; results only to the browser that asked", async () => {
  const h = await harness();
  try {
    const first = await submit(h.base, "quitar-fondo");
    assert.equal(first.status, 202, JSON.stringify(first.body));
    assert.equal(first.before, 3);
    assert.equal(first.body.left, 2);
    assert.match(first.cookie!, /^ff_free=[0-9a-f]{32}; Path=\/herramientas; HttpOnly; Secure; SameSite=Lax/);
    const cookie = first.cookie!.split(";")[0];
    assert.deepEqual(h.started[0], { app: "remove-bg", values: h.started[0].values, owner: `free:${cookie.slice(8)}`, variant: "full" });

    const view = await (await fetch(`${h.base}/herramientas/api/resultado/run1`, { headers: { cookie } })).json() as Record<string, unknown>;
    assert.equal(view.status, "succeeded");
    assert.equal(view.output, "/herramientas/api/resultado/run1/files/out-0.png");
    assert.equal((await fetch(`${h.base}${view.output}`, { headers: { cookie } })).status, 200);
    assert.equal((await fetch(`${h.base}${view.output}`)).status, 404, "no cookie, no result");
    assert.equal((await fetch(`${h.base}${view.output}`, { headers: { cookie: "ff_free=" + "0".repeat(32) } })).status, 404, "another browser's");

    const second = await submit(h.base, "mejorar-foto", { cookie });
    assert.equal(second.status, 202);
    assert.equal(h.started[1].app, "upscale");
    assert.equal(h.started[1].values.scale, 2, "mejorar-foto is fixed at 2×");
    const third = await submit(h.base, "ampliar-imagen", { cookie, scale: "4" });
    assert.equal(third.status, 202);
    assert.equal(h.started[2].values.scale, 4);
    assert.equal(third.body.left, 0);

    const fourth = await submit(h.base, "quitar-fondo", { cookie });
    assert.equal(fourth.status, 429);
    assert.equal(fourth.body.invite, true);
    assert.match(String(fourth.body.error), /tus 3 imágenes gratis de hoy/);
    const other = await submit(h.base, "quitar-fondo", { ip: "198.51.100.1" });
    assert.equal(other.status, 202, "another address has its own three");
    assert.equal(h.started.length, 4);
  } finally { h.close(); }
});

test("bots, wrong files and a busy or empty studio are turned away before a GPU is touched", async () => {
  const h = await harness();
  try {
    assert.equal((await submit(h.base, "quitar-fondo", { trap: "http://spam" })).status, 403, "the hidden field");
    assert.equal((await submit(h.base, "quitar-fondo", { type: "image/gif" })).status, 400);
    assert.equal((await submit(h.base, "ampliar-imagen", { scale: "8" })).status, 400);
    const form = new FormData();
    form.set("imagen", new Blob([new Uint8Array([1])], { type: "image/png" }), "a.png");
    form.set("reto", "x.y");
    form.set("nonce", "1");
    assert.equal((await fetch(`${h.base}/herramientas/api/quitar-fondo`, { method: "POST", body: form })).status, 403, "a forged check");
    assert.equal(h.started.length, 0);
  } finally { h.close(); }
  for (const opts of [{ pick: null }, { busy: "2 runs are still going" }] as const) {
    const s = await harness(opts);
    try {
      const r = await submit(s.base, "quitar-fondo");
      assert.equal(r.status, 503);
      assert.equal(s.started.length, 0);
      assert.equal((await submit(s.base, "quitar-fondo")).before, 3, "a refused run is not counted");
    } finally { s.close(); }
  }
  const off = await harness({ env: { FREEFIELD_FREE_TOOLS: "0" } });
  try { assert.equal((await fetch(`${off.base}/herramientas/quitar-fondo`)).status, 401); } finally { off.close(); }
});
