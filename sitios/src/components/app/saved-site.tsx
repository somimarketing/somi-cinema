"use client";

import { useEffect, useState } from "react";
import type { Data } from "@puckeditor/core";
import { SiteRenderer } from "./site-renderer";
import { load } from "@/lib/storage";

export function SavedSite({ slug, fallback }: { slug: string; fallback: Data }) {
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    setData(load(slug, "published") ?? fallback);
  }, [slug, fallback]);

  if (!data) return <div className="min-h-dvh bg-background" />;

  return (
    <>
      <SiteRenderer data={data} />
      <a
        href="/editor"
        className="fixed bottom-5 right-5 z-50 rounded-full bg-[#1c1c1c] px-5 py-3 font-app text-sm text-white shadow-lg ring-1 ring-white/20 transition-transform hover:-translate-y-0.5"
      >
        Volver al editor
      </a>
    </>
  );
}
