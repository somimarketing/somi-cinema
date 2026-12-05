"use client";

import { Render, type Data } from "@puckeditor/core";
import { config } from "@/config";

export function SiteRenderer({ data }: { data: Data }) {
  return <Render config={config} data={data} />;
}
