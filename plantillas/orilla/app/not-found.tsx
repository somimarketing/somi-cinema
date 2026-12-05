import Link from "next/link";
import BrandMark from "@/components/brand-mark";
import site from "@/content/site.config";

// Un enlace roto llega aquí, en español y con la tipografía del sitio, no a la página en inglés de Next.
export default function NotFound() {
  return (
    <main className="px-gutter flex min-h-[100svh] flex-col bg-salt pb-16 pt-8 text-ink md:pt-10">
      <Link href="/" className="flex w-max items-center gap-3 md:gap-4">
        <BrandMark height={26} on="light" />
        <span className="display text-[18px] leading-none tracking-[-0.02em] md:text-[21px]">{site.brand.name}</span>
      </Link>
      <div className="my-auto pt-16">
        <p className="label text-muted">Error 404</p>
        <h1 className="display mt-6 max-w-[14ch] text-[clamp(2.6rem,6vw,5.6rem)]">Esta página no existe.</h1>
        <p className="mt-8 max-w-[40ch] text-[17px] leading-[1.6] text-ink/80">Puede que el enlace esté mal escrito o que la página ya no esté aquí.</p>
        <Link href="/" className="label mt-10 inline-flex h-12 items-center rounded-[2px] bg-sea px-6 text-foam transition-colors duration-500 hover:bg-accent">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
