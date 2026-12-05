import type { ComponentConfig } from "@puckeditor/core";
import { Art } from "@/components/site/art";
import { Section, SectionHeading } from "@/components/site/section";
import { anchorField, imageField, siNo } from "@/components/site/fields";

/* Ubicación y horario */

export type UbicacionProps = {
  ancla: string;
  etiqueta: string;
  titulo: string;
  direccion: string;
  horarios: { dias: string; horas: string }[];
  telefono: string;
  mapa: "si" | "no";
  busquedaMapa: string;
  imagen: string;
};

export const Ubicacion: ComponentConfig<UbicacionProps> = {
  label: "Ubicación y horario",
  fields: {
    ancla: anchorField,
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    direccion: { type: "textarea", label: "Dirección" },
    horarios: {
      type: "array",
      label: "Horarios",
      arrayFields: {
        dias: { type: "text", label: "Días" },
        horas: { type: "text", label: "Horas" },
      },
      defaultItemProps: { dias: "Lunes a viernes", horas: "9:00 a 18:00" },
      getItemSummary: (item) => item.dias || "Horario",
    },
    telefono: { type: "text", label: "Teléfono visible" },
    mapa: siNo("Mostrar mapa de Google"),
    busquedaMapa: { type: "text", label: "Dirección para el mapa" },
    imagen: imageField("Imagen si no hay mapa"),
  },
  defaultProps: {
    ancla: "ubicacion",
    etiqueta: "Ubicación",
    titulo: "Visítanos.",
    direccion: "Calle y número, colonia, ciudad",
    horarios: [
      { dias: "Lunes a viernes", horas: "9:00 a 18:00" },
      { dias: "Sábado", horas: "10:00 a 14:00" },
    ],
    telefono: "",
    mapa: "no",
    busquedaMapa: "",
    imagen: "",
  },
  render: ({ ancla, etiqueta, titulo, direccion, horarios, telefono, mapa, busquedaMapa, imagen }) => (
    <Section id={ancla}>
      <div className="grid gap-12 md:grid-cols-2 md:gap-20">
        <div>
          <SectionHeading etiqueta={etiqueta} titulo={titulo} />
          <p className="mt-8 whitespace-pre-line text-lg leading-relaxed">{direccion}</p>
          <dl className="mt-10 border-t border-border">
            {horarios?.map((h, i) => (
              <div key={i} className="flex justify-between gap-6 border-b border-border py-4">
                <dt className="text-muted-foreground">{h.dias}</dt>
                <dd className="font-medium tabular-nums">{h.horas}</dd>
              </div>
            ))}
          </dl>
          {telefono && (
            <a
              href={`tel:${telefono.replace(/[^\d+]/g, "")}`}
              className="mt-8 inline-block text-lg font-medium underline-offset-4 hover:underline"
            >
              {telefono}
            </a>
          )}
        </div>
        {mapa === "si" && busquedaMapa ? (
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted md:aspect-auto md:min-h-[460px]">
            <iframe
              title={`Mapa de ${busquedaMapa}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(busquedaMapa)}&output=embed`}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        ) : (
          <Art src={imagen} seed={2} className="aspect-[4/5] rounded-2xl md:aspect-auto md:min-h-[460px]" />
        )}
      </div>
    </Section>
  ),
};

/* Pie de página */

export type PiePaginaProps = {
  marca: string;
  texto: string;
  enlaces: { texto: string; destino: string }[];
  redes: { red: string; enlace: string }[];
  legal: string;
};

export const PiePagina: ComponentConfig<PiePaginaProps> = {
  label: "Pie de página",
  fields: {
    marca: { type: "text", label: "Nombre del negocio" },
    texto: { type: "textarea", label: "Frase corta" },
    enlaces: {
      type: "array",
      label: "Enlaces",
      arrayFields: {
        texto: { type: "text", label: "Texto" },
        destino: { type: "text", label: "Enlace" },
      },
      defaultItemProps: { texto: "Enlace", destino: "#" },
      getItemSummary: (item) => item.texto || "Enlace",
    },
    redes: {
      type: "array",
      label: "Redes sociales",
      arrayFields: {
        red: { type: "text", label: "Nombre de la red" },
        enlace: { type: "text", label: "Enlace" },
      },
      defaultItemProps: { red: "Instagram", enlace: "#" },
      getItemSummary: (item) => item.red || "Red",
    },
    legal: { type: "text", label: "Texto legal" },
  },
  defaultProps: {
    marca: "Tu negocio",
    texto: "Una frase que resuma lo que haces.",
    enlaces: [
      { texto: "Servicios", destino: "#servicios" },
      { texto: "Contacto", destino: "#contacto" },
    ],
    redes: [
      { red: "Instagram", enlace: "#" },
      { red: "Facebook", enlace: "#" },
    ],
    legal: "© 2026 Tu negocio. Todos los derechos reservados.",
  },
  render: ({ marca, texto, enlaces, redes, legal }) => (
    <footer className="border-t border-border px-5 pb-10 pt-16 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl tracking-tight">{marca}</p>
            <p className="mt-3 max-w-xs text-muted-foreground">{texto}</p>
          </div>
          {enlaces?.length > 0 && (
            <nav className="flex flex-col gap-3 text-sm">
              <p className="mb-1 text-muted-foreground">Navegación</p>
              {enlaces.map((link, i) => (
                <a key={i} href={link.destino} className="w-fit hover:underline">
                  {link.texto}
                </a>
              ))}
            </nav>
          )}
          {redes?.length > 0 && (
            <div className="flex flex-col gap-3 text-sm">
              <p className="mb-1 text-muted-foreground">Síguenos</p>
              {redes.map((r, i) => (
                <a key={i} href={r.enlace} target="_blank" rel="noopener noreferrer" className="w-fit hover:underline">
                  {r.red}
                </a>
              ))}
            </div>
          )}
        </div>
        {legal && <p className="mt-16 border-t border-border pt-6 text-xs text-muted-foreground">{legal}</p>}
      </div>
    </footer>
  ),
};
