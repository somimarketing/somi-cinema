import Image from "next/image";
import site from "@/content/site.config";
import { waLink } from "@/lib/whatsapp";

/** Pie de página que se descubre debajo del contenido, con el atardecer y la marca a todo lo ancho. */
export default function Footer() {
  const f = site.footer;
  const c = site.contact;
  const ig = /\[DATO\]|ejemplo/.test(c.instagram) ? "#" : `https://instagram.com/${c.instagram.replace("@", "")}`;
  return (
    <footer id="pie" data-nav="dark" className="relative h-[100svh] min-h-[620px]" style={{ clipPath: "polygon(0% 0, 100% 0%, 100% 100%, 0 100%)" }}>
      <div className="fixed bottom-0 left-0 flex h-[100svh] min-h-[620px] w-full flex-col overflow-hidden bg-sea-deep text-foam">
        <Image src={f.image.src} alt={f.image.alt} fill sizes="100vw" className="object-cover opacity-70" style={{ objectPosition: "50% 62%" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-sea-deep/70 via-sea-deep/20 to-sea-deep/85" />

        <div className="px-gutter relative grid grid-cols-12 gap-x-6 gap-y-10 pt-28 md:pt-32">
          <p className="display col-span-12 max-w-[12ch] text-[clamp(2.4rem,5vw,5.4rem)] md:col-span-6">{f.line}</p>
          <div className="col-span-6 space-y-2 text-[15px] md:col-span-3 md:col-start-8">
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="u-link block w-fit">WhatsApp</a>
            <a href={c.email.includes("[DATO]") ? "#" : `mailto:${c.email}`} className="u-link block w-fit">{c.email.includes("[DATO]") ? "Correo [DATO]" : c.email}</a>
            <a href={ig} className="u-link block w-fit">Instagram {c.instagram}</a>
          </div>
          <div className="col-span-6 space-y-2 text-[15px] text-foam/75 md:col-span-2">
            {site.nav.links.map((l) => <a key={l.href} href={l.href} className="u-link block w-fit">{l.label}</a>)}
          </div>
        </div>

        <div className="relative mt-auto">
          <p aria-hidden className="display select-none whitespace-nowrap text-center leading-[0.78] tracking-[-0.055em] text-foam" style={{ fontSize: "min(31vw, 52vh)" }}>
            {site.brand.name}
          </p>
          <div className="px-gutter flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-foam/15 py-5 text-[12px] text-foam/60">
            <span>© {new Date().getFullYear()} {site.brand.name}. {c.address}</span>
            <a href={f.legalHref.includes("[DATO]") ? "#" : f.legalHref} className="u-link">{f.legal}</a>
            <span>{f.credit}</span>
            <span>{f.madeWith}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
