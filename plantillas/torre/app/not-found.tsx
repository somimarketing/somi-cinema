import Link from "next/link";

// Un enlace roto llega aquí, en español y con la tipografía del sitio, no a la página en inglés de Next.
export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col justify-center px-[var(--gutter)] pb-[12vh] pt-[calc(var(--nav-h)+var(--gutter))]">
      <p className="label text-ink">Error 404</p>
      <h1 className="display split-xl mt-6 max-w-[14ch]">Esta página no existe.</h1>
      <p className="lead mt-8 max-w-[40ch]">Puede que el enlace esté mal escrito o que la página ya no esté aquí.</p>
      <Link href="/" className="label mt-10 inline-flex h-[26px] w-max items-center rounded-[3px] bg-ink px-3 text-paper transition-opacity hover:opacity-80">
        Volver al inicio
      </Link>
    </main>
  );
}
