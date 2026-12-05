import Link from "next/link";
import { site } from "@/content/site.config";

export default function Footer() {
  const { brand, footer, nav } = site;
  // El nombre llena el ancho: el tamaño depende del número de letras
  const size = `min(30vw, ${(150 / Math.max(brand.name.length, 4)).toFixed(2)}vw)`;
  return (
    <footer className="relative overflow-hidden bg-night pt-24 text-salt">
      <div className="wrap flex flex-col gap-10 border-t border-salt/15 pt-10 text-[13px] md:flex-row md:items-start md:justify-between">
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-8 gap-y-3">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className="link-draw">{l.label}</a>
          ))}
        </nav>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-salt/55">
          <Link href={footer.privacy.href} className="link-draw">{footer.privacy.label}</Link>
          <span>{footer.credits}</span>
          <span>{footer.note}</span>
          <span>© {new Date().getFullYear()} {brand.name}</span>
        </div>
      </div>
      {/* pointer-events-none: el contorno de las letras gigantes tapaba el clic en "Aviso de privacidad" en escritorio. */}
      <p aria-hidden="true" className="display pointer-events-none mt-8 select-none whitespace-nowrap text-center leading-[0.76] tracking-[-0.06em] text-salt/95" style={{ fontSize: size, marginBottom: "-0.12em" }}>
        {brand.name}
      </p>
    </footer>
  );
}
