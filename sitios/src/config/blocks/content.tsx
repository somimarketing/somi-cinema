import type { ComponentConfig } from "@puckeditor/core";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Art } from "@/components/site/art";
import { Eyebrow, Section, SectionHeading } from "@/components/site/section";
import { anchorField, imageField, linkField } from "@/components/site/fields";
import { cn } from "@/lib/utils";

/* Cifras */

export type CifrasProps = {
  items: { valor: string; etiqueta: string }[];
};

export const Cifras: ComponentConfig<CifrasProps> = {
  label: "Cifras",
  fields: {
    items: {
      type: "array",
      label: "Cifras",
      arrayFields: {
        valor: { type: "text", label: "Valor" },
        etiqueta: { type: "text", label: "Descripción" },
      },
      defaultItemProps: { valor: "10+", etiqueta: "Descripción breve" },
      getItemSummary: (item) => item.valor || "Cifra",
      max: 4,
    },
  },
  defaultProps: {
    items: [
      { valor: "10+", etiqueta: "años de experiencia" },
      { valor: "500", etiqueta: "clientes atendidos" },
      { valor: "24 h", etiqueta: "tiempo de respuesta" },
    ],
  },
  render: ({ items }) => (
    <section className="px-5 sm:px-8">
      <div
        className={cn(
          "mx-auto grid max-w-6xl border-y border-border sm:divide-x sm:divide-border",
          items?.length === 4 ? "sm:grid-cols-4" : items?.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
        )}
      >
        {items?.map((item, i) => (
          <div key={i} className="border-b border-border py-9 last:border-b-0 sm:border-b-0 sm:px-8 sm:py-10 sm:first:pl-0">
            <p className="font-display text-5xl tracking-tight tabular-nums md:text-6xl">{item.valor}</p>
            <p className="mt-2 text-sm text-muted-foreground">{item.etiqueta}</p>
          </div>
        ))}
      </div>
    </section>
  ),
};

/* Historia (texto e imagen) */

export type HistoriaProps = {
  ancla: string;
  etiqueta: string;
  titulo: string;
  texto: string;
  enlace: { texto: string; destino: string };
  imagen: string;
  textoAlternativo?: string;
  lado: "izquierda" | "derecha";
};

export const Historia: ComponentConfig<HistoriaProps> = {
  label: "Texto e imagen",
  fields: {
    ancla: anchorField,
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    texto: { type: "textarea", label: "Texto" },
    enlace: linkField("Enlace opcional"),
    imagen: imageField(),
    textoAlternativo: { type: "text", label: "Texto alternativo (qué se ve en la imagen)" },
    lado: {
      type: "radio",
      label: "Imagen a la",
      options: [
        { label: "Izquierda", value: "izquierda" },
        { label: "Derecha", value: "derecha" },
      ],
    },
  },
  defaultProps: {
    ancla: "nosotros",
    etiqueta: "Nosotros",
    titulo: "Cuenta cómo empezó todo.",
    texto: "Dos o tres frases sobre tu historia y lo que te hace diferente. La gente compra a quien conoce.",
    enlace: { texto: "", destino: "" },
    imagen: "",
    textoAlternativo: "",
    lado: "izquierda",
  },
  render: ({ ancla, etiqueta, titulo, texto, enlace, imagen, textoAlternativo, lado }) => (
    <Section id={ancla}>
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-20">
        <Art
          src={imagen}
          alt={textoAlternativo}
          seed={1}
          ratio="1/1"
          className={cn("rounded-2xl", lado === "derecha" && "md:order-2")}
        />
        <div>
          <Eyebrow>{etiqueta}</Eyebrow>
          <h2 className="font-display text-4xl leading-[1.05] tracking-tight md:text-5xl">{titulo}</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{texto}</p>
          {enlace?.texto && (
            <Button asChild variant="link" className="mt-6 h-auto px-0 text-base">
              <a href={enlace.destino || "#"}>{enlace.texto}</a>
            </Button>
          )}
        </div>
      </div>
    </Section>
  ),
};

/* Servicios */

export type ServiciosProps = {
  ancla: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  items: { titulo: string; descripcion: string }[];
  columnas: "2" | "3" | "4";
  estilo: "tarjetas" | "lineas";
};

export const Servicios: ComponentConfig<ServiciosProps> = {
  label: "Servicios",
  fields: {
    ancla: anchorField,
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    descripcion: { type: "textarea", label: "Descripción" },
    items: {
      type: "array",
      label: "Servicios",
      arrayFields: {
        titulo: { type: "text", label: "Nombre" },
        descripcion: { type: "textarea", label: "Descripción" },
      },
      defaultItemProps: { titulo: "Nuevo servicio", descripcion: "Qué incluye y para quién es." },
      getItemSummary: (item) => item.titulo || "Servicio",
    },
    columnas: {
      type: "select",
      label: "Columnas",
      options: [
        { label: "2", value: "2" },
        { label: "3", value: "3" },
        { label: "4", value: "4" },
      ],
    },
    estilo: {
      type: "radio",
      label: "Estilo",
      options: [
        { label: "Tarjetas", value: "tarjetas" },
        { label: "Líneas", value: "lineas" },
      ],
    },
  },
  defaultProps: {
    ancla: "servicios",
    etiqueta: "Servicios",
    titulo: "Lo que hacemos por ti.",
    descripcion: "",
    items: [
      { titulo: "Servicio uno", descripcion: "Qué incluye y para quién es." },
      { titulo: "Servicio dos", descripcion: "Qué incluye y para quién es." },
      { titulo: "Servicio tres", descripcion: "Qué incluye y para quién es." },
    ],
    columnas: "3",
    estilo: "tarjetas",
  },
  render: ({ ancla, etiqueta, titulo, descripcion, items, columnas, estilo }) => {
    const cols = { "2": "md:grid-cols-2", "3": "md:grid-cols-3", "4": "md:grid-cols-2 lg:grid-cols-4" }[columnas];
    return (
      <Section id={ancla}>
        <SectionHeading etiqueta={etiqueta} titulo={titulo} descripcion={descripcion} />
        <div className={cn("mt-14 grid gap-5", cols)}>
          {items?.map((item, i) =>
            estilo === "lineas" ? (
              <div key={i} className="border-t border-foreground/80 pt-6">
                <p className="text-sm tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 font-display text-2xl tracking-tight">{item.titulo}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{item.descripcion}</p>
              </div>
            ) : (
              <Card key={i} className="gap-0 rounded-xl border-border/80 py-8 shadow-none">
                <CardHeader className="gap-0 px-7">
                  <p className="text-sm tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
                  <CardTitle className="mt-10 font-display text-2xl font-normal tracking-tight">
                    {item.titulo}
                  </CardTitle>
                  <CardDescription className="mt-3 text-base leading-relaxed">
                    {item.descripcion}
                  </CardDescription>
                </CardHeader>
              </Card>
            )
          )}
        </div>
      </Section>
    );
  },
};

/* Galería */

export type GaleriaProps = {
  ancla: string;
  etiqueta: string;
  titulo: string;
  imagenes: { imagen: string; pie: string }[];
  disposicion: "mosaico" | "cuadricula";
};

export const Galeria: ComponentConfig<GaleriaProps> = {
  label: "Galería",
  fields: {
    ancla: anchorField,
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    imagenes: {
      type: "array",
      label: "Imágenes",
      arrayFields: {
        imagen: imageField(),
        pie: { type: "text", label: "Pie de foto" },
      },
      defaultItemProps: { imagen: "", pie: "" },
      getItemSummary: (item, i) => item.pie || `Imagen ${(i ?? 0) + 1}`,
    },
    disposicion: {
      type: "radio",
      label: "Disposición",
      options: [
        { label: "Mosaico", value: "mosaico" },
        { label: "Cuadrícula", value: "cuadricula" },
      ],
    },
  },
  defaultProps: {
    ancla: "galeria",
    etiqueta: "Galería",
    titulo: "Así se ve por dentro.",
    imagenes: [
      { imagen: "", pie: "" },
      { imagen: "", pie: "" },
      { imagen: "", pie: "" },
      { imagen: "", pie: "" },
    ],
    disposicion: "mosaico",
  },
  render: ({ ancla, etiqueta, titulo, imagenes, disposicion }) => (
    <Section id={ancla}>
      <SectionHeading etiqueta={etiqueta} titulo={titulo} />
      <div
        className={cn(
          "mt-14 grid grid-cols-2 gap-4",
          disposicion === "mosaico" ? "md:auto-rows-[240px] md:grid-cols-4" : "md:grid-cols-3"
        )}
      >
        {imagenes?.map((item, i) => {
          const pos = i % 4;
          const mosaic =
            disposicion === "mosaico"
              ? pos === 0
                ? "col-span-2 aspect-[4/3] md:row-span-2 md:aspect-auto"
                : pos === 3
                  ? "col-span-2 aspect-[2/1] md:aspect-auto"
                  : "aspect-square md:aspect-auto"
              : "aspect-[4/5]";
          return (
            <figure key={i} className={cn("relative", mosaic)}>
              <Art src={item.imagen} alt={item.pie} seed={i + 1} className="absolute inset-0 rounded-xl" />
              {item.pie && (
                <figcaption className="absolute bottom-3 left-3 rounded-md bg-background/85 px-2.5 py-1 text-xs font-medium backdrop-blur">
                  {item.pie}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </Section>
  ),
};
