import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Thumbnail } from "@/components/app/thumbnail";
import { templates } from "@/templates/duna";
import { blockCount } from "@/config/meta";
import { palettes, fontPairs } from "@/lib/themes";

export default function Home() {
  const paletteCount = Object.keys(palettes).length;
  const fontCount = Object.keys(fontPairs).length;

  return (
    <main className="min-h-dvh bg-[#f7f6f2] text-[#1c1c1c]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <p className="text-sm font-semibold">Somi XL</p>
        <p className="text-sm text-[#6b6a66]">Vista previa</p>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8 md:pt-16">
        <h1 className="text-5xl font-light tracking-tight md:text-6xl">Plantillas</h1>
        <p className="mt-4 max-w-lg text-lg text-[#6b6a66]">
          Elige una plantilla, cámbiala bloque por bloque y publícala.
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-5 pb-24 sm:px-8 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <article
            key={t.slug}
            className="overflow-hidden rounded-2xl border border-[#e4e2dc] bg-white transition-shadow hover:shadow-[0_8px_30px_rgba(28,28,28,0.08)]"
          >
            <div className="relative border-b border-[#e4e2dc]">
              <Thumbnail data={t.data} />
              <Link href="/editor" className="absolute inset-0" aria-label={`Editar ${t.nombre}`} />
            </div>
            <div className="p-6">
              <h2 className="text-xl font-semibold">{t.nombre}</h2>
              <p className="mt-1 text-sm text-[#6b6a66]">{t.giro}</p>
              <p className="mt-4 text-sm text-[#6b6a66]">
                {blockCount} bloques · {paletteCount} paletas · {fontCount} tipografías
              </p>
              <div className="mt-6 flex gap-2">
                <Link
                  href="/editor"
                  className="inline-flex h-10 items-center rounded-full bg-[#1c1c1c] px-5 text-sm text-white transition-opacity hover:opacity-90"
                >
                  Editar plantilla
                </Link>
                <Link
                  href={`/plantilla/${t.slug}`}
                  className="inline-flex h-10 items-center gap-1 rounded-full border border-[#e4e2dc] px-5 text-sm transition-colors hover:bg-[#efeee9]"
                >
                  Ver sitio
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
