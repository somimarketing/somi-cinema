// SOMI XL: the brand files anyone may load, signed in or not, on every deployment.
//   GET /favicon.ico                        web/brand/xl-favicon.ico: 16, 32 and 48 px, each rendered from
//                                           somi-xl-icon.svg, the icon every page already inlines
//   GET /apple-touch-icon.png               web/brand/xl-apple-touch-icon.png: the same icon at 180 px. iOS asks for
//   GET /apple-touch-icon-precomposed.png   it at the root when a page is saved to the home screen
//   GET /brand/xl-compartir.png             the link preview picture: 1200x630, the main mark (xl-main-midnight.svg)
//                                           on Canvas #F7F6F2
// Everything else under /brand stays behind accounts or the passcode, as before.
//
// Browsers ask for /favicon.ico at the root on their own, and so do the template previews that have no icon of their
// own. Before this, a signed-out visitor got a 401 with the whole sign-in page (270 KB) in its place.
//
// The files are rendered from the approved SVGs, never redrawn (rsvg-convert, 4 Dec 2026): the favicon is
// somi-xl-icon.svg at 16, 32 and 48 px as the PNG entries of one ICO, the touch icon the same SVG at 180 px, and the
// share picture xl-main-midnight.svg with its drawing 420 px wide, centred by the drawing on a 1200x630 Canvas ground.
// If one of those SVGs changes, render these again. They are read once at start-up (about 18 KB together).
// The share picture's address carries a hash of its bytes (?v=), so a new picture reaches WhatsApp and the rest
// under a new address, and the hashed address can be kept for a year.
// FREEFIELD_PUBLIC_URL is the address in og:image (default https://xl.somi.city), as server/somi-tools.ts reads it.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BRAND = join(dirname(fileURLToPath(import.meta.url)), "..", "web", "brand");
const SITE = (process.env.FREEFIELD_PUBLIC_URL || "https://xl.somi.city").replace(/\/$/, "");

const DAY = "public, max-age=86400, stale-while-revalidate=604800";
const YEAR = "public, max-age=31536000, immutable";

type Archivo = { body: Buffer; type: string; etag: string; hash: string };
function archivo(name: string, type: string): Archivo | null {
  try {
    const body = readFileSync(join(BRAND, name));
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 10);
    return { body, type, etag: `"${hash}"`, hash };
  } catch {
    return null;   // a missing file is a 404 from the studio, never a broken page
  }
}

const FAVICON = archivo("xl-favicon.ico", "image/x-icon");
const TOUCH = archivo("xl-apple-touch-icon.png", "image/png");
const SHARE = archivo("xl-compartir.png", "image/png");

const RUTAS: Record<string, Archivo | null> = {
  "/favicon.ico": FAVICON,
  "/apple-touch-icon.png": TOUCH,
  "/apple-touch-icon-precomposed.png": TOUCH,
  "/brand/xl-compartir.png": SHARE,
};

/** The link preview picture, for og:image and twitter:image: an absolute https address, or null without the file. */
export const SHARE_IMAGE = SHARE
  ? { url: `${SITE}/brand/xl-compartir.png?v=${SHARE.hash}`, width: 1200, height: 630, type: "image/png", alt: "SOMI XL" }
  : null;

/** The og:image and twitter:image tags for a public page, after its other Open Graph tags. Empty without the file. */
export function shareImageTags(): string {
  if (!SHARE_IMAGE) return "";
  const { url, width, height, type, alt } = SHARE_IMAGE;
  return `<meta property="og:image" content="${url}"><meta property="og:image:type" content="${type}">`
    + `<meta property="og:image:width" content="${width}"><meta property="og:image:height" content="${height}">`
    + `<meta property="og:image:alt" content="${alt}"><meta name="twitter:image" content="${url}"><meta name="twitter:image:alt" content="${alt}">`;
}

/** The favicon as a link, for Safari and for search engines (both skip the inline SVG). Empty without the file. */
export const FAVICON_LINK = FAVICON ? `<link rel="icon" href="/favicon.ico" sizes="48x48">` : "";

/** Answers the request and returns true when it is one of the files above; false leaves it to the studio. */
export function marcaPublica(req: IncomingMessage, res: ServerResponse, url: URL): boolean {
  const method = (req.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") return false;
  const raw = (req.url ?? "/").split(/[?#]/)[0];
  const f = Object.hasOwn(RUTAS, raw) ? RUTAS[raw] : null;
  if (!f) return false;
  const cache = f === SHARE && url.searchParams.get("v") === f.hash ? YEAR : DAY;
  const headers = { "content-type": f.type, "cache-control": cache, etag: f.etag, "x-content-type-options": "nosniff" };
  if (String(req.headers["if-none-match"] ?? "").split(/\s*,\s*/).includes(f.etag)) {
    res.writeHead(304, headers);
    res.end();
    return true;
  }
  res.writeHead(200, { ...headers, "content-length": f.body.byteLength });
  res.end(method === "HEAD" ? undefined : f.body);
  return true;
}
