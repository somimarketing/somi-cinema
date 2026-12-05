import Link from "next/link";

// Un enlace roto llega aquí, en español y con la tipografía del sitio, no a la página en inglés de Next.
export default function NotFound() {
  return (
    <main className="wrap flex min-h-[100svh] flex-col justify-center pb-20 pt-32">
      <p className="label">Error 404</p>
      <h1 className="t-h2 mt-6 max-w-[14ch] text-bone">Esta página no existe.</h1>
      <p className="t-lead mt-8 max-w-[40ch] text-bone/70">Puede que el enlace esté mal escrito o que la página ya no esté aquí.</p>
      <Link href="/" className="btn btn-line mt-10 self-start">Volver al inicio</Link>
    </main>
  );
}
