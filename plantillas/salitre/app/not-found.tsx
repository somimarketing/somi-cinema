import Link from "next/link";
import { site } from "@/content/site.config";

// Un enlace roto llega aquí, en español y con la tipografía del sitio, no a la página en inglés de Next.
export default function NotFound() {
  const n = site.notFound;
  return (
    <main className="flex min-h-[100svh] flex-col justify-center bg-night px-[var(--gutter)] pb-[12vh] pt-[128px] text-salt">
      <p className="label text-tide">{n.label}</p>
      <h1 className="display mt-6 max-w-[14ch] text-[clamp(48px,7vw,120px)] leading-[0.9] tracking-[-0.045em]">{n.title}</h1>
      <p className="mt-8 max-w-[40ch] text-[16px] leading-relaxed text-salt/75">{n.text}</p>
      <Link href="/" className="link-draw mt-10 w-fit text-[15px]">{n.back} →</Link>
    </main>
  );
}
