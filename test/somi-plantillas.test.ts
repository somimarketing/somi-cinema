// SOMI XL /plantillas: the public showcase and the static previews. The real server.ts is started twice, once with
// accounts on (against a tiny fake Supabase that is never asked for anything here) and once with a passcode, both
// pointed at test/fixtures/plantillas, and asked as a signed-out visitor would. Traversal attempts go over raw HTTP,
// because fetch() resolves "..", and "%2e%2e" with it, before the request ever leaves.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { plantillasPublicas, readCatalog, showcasePage } from "../server/somi-plantillas.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = join(ROOT, "test", "fixtures", "plantillas");

async function freePort(): Promise<number> {
  const s = createServer();
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  const p = (s.address() as AddressInfo).port;
  await new Promise((r) => s.close(r));
  return p;
}

/** One request with the path exactly as written: nothing resolves its dot segments on the way. */
function raw(base: string, path: string, method = "GET", headers: Record<string, string> = {}): Promise<{ status: number; headers: Record<string, unknown>; body: string }> {
  const { hostname, port } = new URL(base);
  return new Promise((ok, fail) => {
    const req = request({ hostname, port, path, method, headers }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => { body += c; });
      res.on("end", () => ok({ status: res.statusCode!, headers: res.headers, body }));
    });
    req.on("error", fail);
    req.end();
  });
}

async function startStudio(env: Record<string, string>): Promise<{ base: string; proc: ChildProcess }> {
  const port = await freePort();
  const proc = spawn(process.execPath, ["--experimental-strip-types", "--disable-warning=ExperimentalWarning", "server/server.ts"], {
    cwd: ROOT, stdio: ["ignore", "pipe", "pipe"],
    env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, PORT: String(port),
      FREEFIELD_OUT: mkdtempSync(join(tmpdir(), "xl-plantillas-")), FREEFIELD_PLANTILLAS: FIXTURE, ...env },
  });
  let log = "";
  await new Promise<void>((ok, fail) => {
    const t = setTimeout(() => fail(new Error(`the studio did not start:\n${log}`)), 30000);
    proc.stdout!.on("data", (d: Buffer) => { log += d; if (log.includes("SOMI XL on")) { clearTimeout(t); ok(); } });
    proc.stderr!.on("data", (d) => { log += d; });
    proc.on("exit", (c) => { clearTimeout(t); fail(new Error(`the studio exited (${c}):\n${log}`)); });
  });
  return { base: `http://127.0.0.1:${port}`, proc };
}

let fake: Server;
let accounts: { base: string; proc: ChildProcess };
let passcode: { base: string; proc: ChildProcess };
before(async () => {
  fake = createServer((_req, res) => { res.writeHead(404, { "content-type": "application/json" }); res.end("{}"); });
  await new Promise<void>((r) => fake.listen(0, "127.0.0.1", r));
  const sb = `http://127.0.0.1:${(fake.address() as AddressInfo).port}`;
  [accounts, passcode] = await Promise.all([
    startStudio({ SUPABASE_URL: sb, SUPABASE_ANON_KEY: "anon-key" }),
    startStudio({ FREEFIELD_PASSCODE: "a-test-passcode" }),
  ]);
});
after(() => {
  for (const s of [accounts, passcode]) { s?.proc.removeAllListeners("exit"); s?.proc.kill(); }
  fake?.close();
});

// ---- the catalog and the page ----
test("catalogo.json: entries without a safe slug, a name or a line are left out; a missing file is an empty list", () => {
  assert.deepEqual(readCatalog(FIXTURE).map((p) => p.slug), ["demo-estudio", "sin-vista", "demo-medida"]);
  assert.deepEqual(readCatalog(join(FIXTURE, "no-existe")), []);
});

test("catalogo.json: grupo is kept only as \"medida\", etiqueta only as a short string, trimmed", () => {
  const dir = mkdtempSync(join(tmpdir(), "xl-plantillas-grupo-"));
  const e = (slug: string, extra: Record<string, unknown>) => ({ slug, nombre: slug, linea: "Una línea.", ...extra });
  writeFileSync(join(dir, "catalogo.json"), JSON.stringify([
    e("verda", { grupo: "medida", etiqueta: "  Ejemplo en inglés  " }),
    e("otra-cosa", { grupo: "plantilla", etiqueta: 7 }),
    e("mayusculas", { grupo: "MEDIDA", etiqueta: "   " }),
    e("larga", { etiqueta: "x".repeat(41) }),
    e("normal", {}),
  ]));
  const got = readCatalog(dir);
  assert.deepEqual(got[0], { slug: "verda", nombre: "verda", linea: "Una línea.", grupo: "medida", etiqueta: "Ejemplo en inglés" });
  for (const p of got.slice(1)) {
    assert.equal(p.grupo, undefined, `${p.slug}: anything but "medida" is a template`);
    assert.equal(p.etiqueta, undefined, `${p.slug}: no usable etiqueta`);
  }
  assert.equal(got.length, 5);
});

test("medida entries leave the wheel and the template list for their own group, with Cotizar algo así", () => {
  const html = showcasePage(readCatalog(FIXTURE), (f) => f.endsWith("-escritorio.webp"));
  const todasHtml = /<section class="todas"[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
  const medida = /<section class="medida"[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
  assert.match(medida, /<h2 id="medida-t">Hecho a la medida<\/h2>/);
  assert.match(medida, /<h3 id="p-demo-medida">Medida de prueba<\/h3>/);
  assert.match(medida, /<p class="etiqueta">Ejemplo en inglés<\/p>/);
  assert.match(medida, /Un sitio hecho a la medida, de prueba\./);
  assert.match(medida, /src="\/plantillas\/portadas\/demo-medida-escritorio\.webp"/);
  assert.match(medida, /href="\/plantillas\/demo-medida\/" target="_blank" rel="noopener">Ver en vivo<span class="sr"> Medida de prueba \(se abre en otra pestaña\)/);
  assert.match(medida, /href="\/cotizar\?plantilla=demo-medida">Cotizar algo así<span class="sr">, como Medida de prueba<\/span>/);
  assert.doesNotMatch(medida, /Comprar/, "a made-to-order example is not for sale");
  assert.doesNotMatch(todasHtml, /demo-medida/, "not in the template list");
  const wheel = /<section class="rueda"[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
  assert.doesNotMatch(wheel, /Medida de prueba|demo-medida/, "not on the wheel or its index");
  const datos = JSON.parse(/<script type="application\/json" id="datos">([\s\S]*?)<\/script>/.exec(html)![1]);
  assert.deepEqual(datos.map((p: { slug: string }) => p.slug), ["demo-estudio", "sin-vista"]);
  assert.ok(html.indexOf('class="todas"') < html.indexOf('class="medida"'), "the group comes after the templates");
  assert.match(todasHtml, /Comprar<span class="sr"> Estudio de prueba<\/span>/, "templates say Comprar");
  assert.doesNotMatch(html, /—/, "no em dashes");
});

test("with no medida entries there is no Hecho a la medida group", () => {
  const html = showcasePage(readCatalog(FIXTURE).filter((p) => p.grupo !== "medida"), () => false);
  assert.doesNotMatch(html, /Hecho a la medida|class="medida"|Cotizar algo así/);
  assert.doesNotMatch(html, /class="etiqueta"/);
});

test("the page lists each template with its cover, its live link and the quote link, and no price", () => {
  const html = showcasePage(readCatalog(FIXTURE), (f) => f === "demo-estudio-escritorio.webp");
  assert.match(html, /<html lang="es"/);
  assert.match(html, /<h1 id="titulo">Plantillas web de Somi<\/h1>/);
  assert.match(html, /<h3 id="p-demo-estudio">Estudio de prueba<\/h3>/);
  assert.match(html, /href="\/plantillas\/demo-estudio\/" target="_blank" rel="noopener"/);
  assert.match(html, /href="\/cotizar\?plantilla=demo-estudio"/);
  assert.match(html, /src="\/plantillas\/portadas\/demo-estudio-escritorio\.webp"/);
  assert.doesNotMatch(html, /sin-vista-escritorio\.webp/, "a cover that is not there is a plain card, not a broken image");
  assert.match(html, /<div class="escena" aria-hidden="true">/, "the 3D cards are decoration for screen readers");
  assert.match(html, /use\.typekit\.net\/mwl5cya\.css/);
  assert.doesNotMatch(html, /—/, "no em dashes");
  const text = html.split("</head>")[1].replace(/<script[\s\S]*?<\/script>/g, "");
  assert.doesNotMatch(text, /\$\s?\d|MXN|USD|precio|pago/i, "no prices, no payment");
});

test("with no catalogo.json the page still renders, empty and honest, and nothing else is served", async () => {
  const handler = plantillasPublicas(mkdtempSync(join(tmpdir(), "xl-plantillas-vacio-")));
  const srv = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://local");
    const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (!(await handler(req, res, parts, url))) { res.writeHead(418); res.end(); }
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  try {
    const page = await raw(base, "/plantillas");
    assert.equal(page.status, 200);
    assert.match(page.body, /Pronto/);
    assert.equal((await raw(base, "/plantillas/arquitectura-studio/")).status, 404);
    assert.equal((await raw(base, "/plantillas/portadas/x.webp")).status, 404);
    assert.equal((await raw(base, "/api/history")).status, 418, "anything outside /plantillas is left to the studio");
  } finally {
    srv.close();
  }
});

// ---- the real server, signed out ----
for (const [name, studio] of [["accounts on", () => accounts], ["passcode", () => passcode]] as const) {
  test(`${name}: /plantillas is public, the studio is not`, async () => {
    const { base } = studio();
    const page = await raw(base, "/plantillas");
    assert.equal(page.status, 200);
    assert.match(String(page.headers["content-type"]), /^text\/html/);
    assert.equal(page.headers["cache-control"], "public, max-age=300");
    assert.match(page.body, /Plantillas web de Somi/);
    assert.equal((await raw(base, "/plantillas/")).status, 200);
    const headOnly = await raw(base, "/plantillas", "HEAD");
    assert.equal(headOnly.status, 200);
    assert.equal(headOnly.body, "");
    assert.equal((await raw(base, "/api/history")).status, 401);
    // signed out, / is the front door's gallery with accounts on (server/somi-puerta.ts), the passcode door on a pod
    assert.equal((await raw(base, "/")).status, name === "accounts on" ? 200 : 401);
  });
}

test("a template's preview is served from its vista/ folder, with the right type", async () => {
  const { base } = accounts;
  const bare = await raw(base, "/plantillas/demo-estudio?x=1");
  assert.equal(bare.status, 301);
  assert.equal(bare.headers.location, "/plantillas/demo-estudio/?x=1");
  const index = await raw(base, "/plantillas/demo-estudio/");
  assert.equal(index.status, 200);
  assert.match(String(index.headers["content-type"]), /^text\/html/);
  assert.match(index.body, /<h1>Estudio de prueba<\/h1>/);
  const css = await raw(base, "/plantillas/demo-estudio/css/estilo.css");
  assert.equal(css.status, 200);
  assert.match(String(css.headers["content-type"]), /^text\/css/);
  assert.equal(css.headers["x-content-type-options"], "nosniff");
  const dir = await raw(base, "/plantillas/demo-estudio/css");
  assert.equal(dir.status, 301);
  assert.equal(dir.headers.location, "/plantillas/demo-estudio/css/");
  const cover = await raw(base, "/plantillas/portadas/demo-estudio-escritorio.webp");
  assert.equal(cover.status, 200);
  assert.equal(cover.headers["content-type"], "image/webp");
  assert.equal((await raw(base, "/plantillas/portadas/demo-estudio-escritorio.webp", "HEAD")).body, "");
  // the home's showcase video: video/mp4, and in byte ranges, which Safari on an iPhone asks for before it plays
  const video = await raw(base, "/plantillas/portadas/demo-estudio-video.mp4");
  assert.equal(video.status, 200);
  assert.equal(video.headers["content-type"], "video/mp4");
  assert.equal(video.headers["accept-ranges"], "bytes");
  const trozo = await raw(base, "/plantillas/portadas/demo-estudio-video.mp4", "GET", { range: "bytes=0-1" });
  assert.equal(trozo.status, 206);
  assert.equal(trozo.headers["content-type"], "video/mp4");
  assert.equal(trozo.headers["content-range"], `bytes 0-1/${video.body.length}`);
  assert.equal(trozo.body, video.body.slice(0, 2));
  // and never kept by the edge in front of the site, which would hand one range to every later request
  assert.equal(trozo.headers["vercel-cdn-cache-control"], "no-store");
  assert.equal(trozo.headers["cdn-cache-control"], "no-store");
  assert.equal(cover.headers["vercel-cdn-cache-control"], undefined, "pictures stay cacheable at the edge");
  const medida = await raw(base, "/plantillas/demo-medida/");
  assert.equal(medida.status, 200, "a medida slug's preview is served like a template's");
  assert.match(medida.body, /<h1>Medida de prueba<\/h1>/);
  assert.equal((await raw(base, "/plantillas/portadas/demo-medida-escritorio.webp")).status, 200);
  const page = await raw(base, "/plantillas");
  assert.match(page.body, /Hecho a la medida/);
});

test("nothing outside vista/ is ever served: traversal, sources, unlisted slugs", async () => {
  const { base } = accounts;
  const refused = [
    "/plantillas/demo-estudio/../../package.json",
    "/plantillas/demo-estudio/../README.md",
    "/plantillas/demo-estudio/%2e%2e/%2e%2e/package.json",
    "/plantillas/demo-estudio/%2E%2E/README.md",
    "/plantillas/demo-estudio/..%2fREADME.md",
    "/plantillas/demo-estudio/..%5cREADME.md",
    "/plantillas/demo-estudio/..\\README.md",
    "/plantillas/demo-estudio/README.md",
    "/plantillas/demo-estudio/package.json",
    "/plantillas/demo-estudio/vista/index.html",
    "/plantillas/demo-estudio/.env",
    "/plantillas/demo-estudio/index.html/",
    "/plantillas/oculta/",
    "/plantillas/oculta/index.html",
    "/plantillas/no-existe/",
    "/plantillas/sin-vista/",
    "/plantillas/sin-vista/README.md",
    "/plantillas/catalogo.json",
    "/plantillas/portadas/../catalogo.json",
    "/plantillas/portadas/%2e%2e%2fcatalogo.json",
    "/plantillas/portadas/no-existe.webp",
    "/plantillas/portadas/no-existe.mp4",
    "/plantillas/portadas/demo-estudio-video.mov",
    "/plantillas/portadas/",
    "/plantillas/%2e%2e/package.json",
    "//plantillas/demo-estudio/",
  ];
  for (const path of refused) {
    const r = await raw(base, path);
    assert.notEqual(r.status, 200, path);
    assert.doesNotMatch(r.body, /"private": true|Fuente|source notes|never served/i, `${path} leaked a file`);
    if (path.startsWith("/plantillas")) {
      assert.equal(r.status, 404, path);
      assert.match(r.body, /No encontramos esta página/, `${path}: the 404 is in Spanish`);
    }
  }
  const post = await raw(base, "/plantillas", "POST");
  assert.equal(post.status, 405);
  assert.equal(post.headers.allow, "GET, HEAD");
});
