import { site, pageUrl } from "@/content/site.config";

/** Cabecera de las páginas internas (aviso de privacidad, 404): la marca lleva de vuelta a la portada.
 *  Sin enlaces a anclas de la portada: al cargarla desde aquí, el loader la abre siempre arriba. */
export default function SubpageHeader() {
  return (
    <header className="wrap flex items-center py-5">
      <a href={pageUrl("/")} className="display text-[22px] tracking-[-0.03em]">
        {site.brand.name}
      </a>
    </header>
  );
}
