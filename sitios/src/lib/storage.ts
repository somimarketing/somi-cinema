import type { Data } from "@puckeditor/core";

/*
  Preview storage: the browser's own storage, one copy per visitor.
  Production version moves this to the Somi XL database (one row per buyer site).
*/

const key = (slug: string, kind: "draft" | "published") => `somi-xl:${slug}:${kind}`;

export function load(slug: string, kind: "draft" | "published"): Data | null {
  try {
    const raw = window.localStorage.getItem(key(slug, kind));
    return raw ? (JSON.parse(raw) as Data) : null;
  } catch {
    return null;
  }
}

export function save(slug: string, kind: "draft" | "published", data: Data) {
  try {
    window.localStorage.setItem(key(slug, kind), JSON.stringify(data));
  } catch {
    /* storage unavailable: keep working in memory */
  }
}

export function clear(slug: string) {
  try {
    window.localStorage.removeItem(key(slug, "draft"));
    window.localStorage.removeItem(key(slug, "published"));
  } catch {
    /* ignore */
  }
}
