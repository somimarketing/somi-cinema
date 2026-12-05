"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Puck, type Data } from "@puckeditor/core";
import "@puckeditor/core/puck.css";
import { config, dictionary, viewports } from "@/config";
import { clear, load, save } from "@/lib/storage";

export function Editor({ slug, nombre, initial }: { slug: string; nombre: string; initial: Data }) {
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    setData(load(slug, "draft") ?? initial);
  }, [slug, initial, version]);

  if (!data) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f7f6f2] font-app text-sm text-[#6b6a66]">
        Cargando editor
      </div>
    );
  }

  return (
    <Puck
      key={version}
      config={config}
      data={data}
      dictionary={dictionary}
      viewports={viewports}
      headerTitle={nombre}
      height="100dvh"
      onChange={(next) => save(slug, "draft", next)}
      onPublish={(next) => {
        save(slug, "draft", next);
        save(slug, "published", next);
        router.push("/sitio");
      }}
      overrides={{
        headerActions: ({ children }) => (
          <>
            <button
              type="button"
              onClick={() => {
                clear(slug);
                setData(null);
                setVersion((v) => v + 1);
              }}
              className="rounded-md px-3 py-1.5 font-app text-sm text-[#6b6a66] hover:bg-[#efeee9] hover:text-[#1c1c1c]"
            >
              Restablecer
            </button>
            <a
              href="/plantilla/duna"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-3 py-1.5 font-app text-sm text-[#6b6a66] hover:bg-[#efeee9] hover:text-[#1c1c1c]"
            >
              Ver original
            </a>
            {children}
          </>
        ),
      }}
    />
  );
}
