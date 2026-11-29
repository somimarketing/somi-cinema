"use client";
import { useState, useSyncExternalStore } from "react";
import site from "@/content/site.config";

const KEY = "cookies-ok";

export default function CookieBanner() {
  const c = site.cookies;
  const [dismissed, setDismissed] = useState(false);
  const stored = useSyncExternalStore(
    () => () => {},
    () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } },
    () => true,
  );
  if (!c.enabled || stored || dismissed) return null;
  return (
    <div role="region" aria-label="Aviso de cookies" className="fixed bottom-[var(--gutter)] left-1/2 z-50 flex w-max max-w-[calc(100vw-20px)] -translate-x-1/2 items-center gap-3 rounded-[3px] bg-paper py-[5px] pl-3 pr-[5px] text-ink shadow-[0_8px_30px_rgb(0_0_0/0.10)]">
      <p className="label text-muted md:whitespace-nowrap">
        {c.text} <a href={c.href} className="text-ink underline-offset-2 hover:underline">{c.linkLabel}</a>
      </p>
      <button
        type="button"
        onClick={() => { try { localStorage.setItem(KEY, "1"); } catch {} setDismissed(true); }}
        className="label rounded-[2px] bg-fog px-3 py-[6px] text-ink transition-colors hover:bg-ink hover:text-paper"
      >
        {c.accept}
      </button>
    </div>
  );
}
