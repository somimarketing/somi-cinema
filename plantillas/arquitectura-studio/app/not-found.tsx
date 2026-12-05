import Link from "next/link";

// A broken link or a wrong project address lands here, in Spanish and in the site's own type, not on Next's English page.
export default function NotFound() {
  return (
    <main className="wrap flex min-h-[100svh] flex-col justify-center pt-32 pb-20">
      <p className="label">Error 404</p>
      <h1 className="display mt-6 max-w-[14ch] text-[clamp(2.8rem,8vw,7.5rem)]">Esta página no existe.</h1>
      <p className="lead mt-8 max-w-[40ch]">Puede que el enlace esté mal escrito o que la página ya no esté aquí.</p>
      <Link href="/" className="link-line mt-10 inline-block self-start text-[clamp(1.1rem,1.6vw,1.4rem)] font-display">
        Volver al inicio
      </Link>
    </main>
  );
}
