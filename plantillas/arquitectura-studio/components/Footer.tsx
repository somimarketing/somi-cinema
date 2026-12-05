import Link from "next/link";
import { site } from "@/content/site.config";
import Wordmark from "./Wordmark";

export default function Footer() {
  return (
    <footer className="bg-ink text-[#f4f1ec]">
      <div className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-white/15 py-6 text-[13px] text-white/55">
        <Link href="/" className="text-[17px] text-white">
          <Wordmark />
        </Link>
        <span>
          © {site.footer.year} {site.brand.name} {site.brand.suffix}. {site.footer.legal}
        </span>
        <Link href="/aviso-de-privacidad" className="link-line">
          {site.footer.privacy}
        </Link>
        <a href={site.footer.creditHref} className="link-line" target="_blank" rel="noreferrer">
          {site.footer.credit}
        </a>
        <a href="#top" className="link-line">
          Volver arriba ↑
        </a>
      </div>
    </footer>
  );
}
