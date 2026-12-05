import type { Metadata } from "next";
import { site, pageUrl } from "@/content/site.config";
import SubpageHeader from "@/components/subpage-header";

export const metadata: Metadata = { title: `Página no encontrada · ${site.brand.name}` };

// Un enlace roto llega aquí, en español y con la tipografía del sitio, no a la página en inglés de Next.
export default function NotFound() {
  return (
    <main className="min-h-[100svh] bg-ink text-caliche flex flex-col">
      <SubpageHeader />
      <div className="wrap flex-1 flex flex-col justify-center pb-[12vh]">
        <p className="label text-caliche/80">Error 404</p>
        <h1 className="display mt-6 text-[clamp(52px,9vw,150px)] leading-[0.88] tracking-[-0.05em] max-w-[12ch]">Esta página no existe.</h1>
        <p className="mt-8 text-[17px] md:text-[19px] leading-[1.5] text-caliche/85 max-w-[40ch]">Puede que el enlace esté mal escrito o que la página ya no esté aquí.</p>
        <a href={pageUrl("/")} className="mt-10 inline-flex w-max items-center gap-4 bg-ocotillo-ink text-caliche text-[16px] font-medium px-7 py-4 rounded-[2px] hover:bg-caliche hover:text-ink transition-colors duration-500">
          Volver al inicio
        </a>
      </div>
    </main>
  );
}
