import type { ComponentConfig } from "@puckeditor/core";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Art } from "@/components/site/art";
import { NavMenu } from "@/components/site/nav-menu";
import { Eyebrow } from "@/components/site/section";
import { imageField, linkField, siNo } from "@/components/site/fields";
import { cn } from "@/lib/utils";

type Link = { texto: string; destino: string };

/* Navegación */

export type NavegacionProps = {
  marca: string;
  enlaces: Link[];
  boton: Link;
  fija: "si" | "no";
};

export const Navegacion: ComponentConfig<NavegacionProps> = {
  label: "Navegación",
  fields: {
    marca: { type: "text", label: "Nombre del negocio" },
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
    boton: linkField("Botón"),
    fija: siNo("Fija al hacer scroll"),
  },
  defaultProps: {
    marca: "Tu negocio",
    enlaces: [
      { texto: "Servicios", destino: "#servicios" },
      { texto: "Contacto", destino: "#contacto" },
    ],
    boton: { texto: "Escríbenos", destino: "#contacto" },
    fija: "si",
  },
  render: ({ marca, enlaces, boton, fija }) => (
    <header
      className={cn(
        "z-30 border-b border-border/70 bg-background/85 px-5 backdrop-blur-md sm:px-8",
        fija === "si" && "sticky top-0"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 md:gap-6">
        <a href="#" className="min-w-0 truncate font-display text-xl tracking-tight">
          {marca}
        </a>
        <nav className="hidden items-center gap-8 text-sm md:flex">
          {enlaces?.map((link, i) => (
            <a
              key={i}
              href={link.destino}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.texto}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {boton?.texto && (
            <Button asChild size="sm" className="max-[359px]:hidden">
              <a href={boton.destino || "#"}>{boton.texto}</a>
            </Button>
          )}
          <NavMenu marca={marca} enlaces={enlaces} boton={boton} />
        </div>
      </div>
    </header>
  ),
};

/* Portada */

export type PortadaProps = {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  botonPrincipal: Link;
  botonSecundario: Link;
  imagen: string;
  textoAlternativo?: string;
  disposicion: "dividida" | "centrada";
};

export const Portada: ComponentConfig<PortadaProps> = {
  label: "Portada",
  fields: {
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    subtitulo: { type: "textarea", label: "Subtítulo" },
    botonPrincipal: linkField("Botón principal"),
    botonSecundario: linkField("Botón secundario"),
    imagen: imageField("Imagen principal"),
    textoAlternativo: { type: "text", label: "Texto alternativo (qué se ve en la imagen)" },
    disposicion: {
      type: "radio",
      label: "Disposición",
      options: [
        { label: "Dividida", value: "dividida" },
        { label: "Centrada", value: "centrada" },
      ],
    },
  },
  defaultProps: {
    etiqueta: "Bienvenido",
    titulo: "Un título que diga exactamente lo que haces.",
    subtitulo: "Una frase que explique por qué tus clientes te eligen a ti y no a otro.",
    botonPrincipal: { texto: "Empezar", destino: "#contacto" },
    botonSecundario: { texto: "Ver más", destino: "#servicios" },
    imagen: "",
    textoAlternativo: "",
    disposicion: "dividida",
  },
  render: ({ etiqueta, titulo, subtitulo, botonPrincipal, botonSecundario, imagen, textoAlternativo, disposicion }) => {
    const buttons = (
      <div className={cn("mt-9 flex flex-wrap gap-3", disposicion === "centrada" && "justify-center")}>
        {botonPrincipal?.texto && (
          <Button asChild size="lg" className="h-12 px-6 text-base">
            <a href={botonPrincipal.destino || "#"}>
              {botonPrincipal.texto}
              <ArrowRight />
            </a>
          </Button>
        )}
        {botonSecundario?.texto && (
          <Button asChild size="lg" variant="outline" className="h-12 bg-transparent px-6 text-base">
            <a href={botonSecundario.destino || "#"}>{botonSecundario.texto}</a>
          </Button>
        )}
      </div>
    );

    if (disposicion === "centrada") {
      return (
        <section className="px-5 pb-20 pt-20 sm:px-8 md:pt-28">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <Eyebrow>{etiqueta}</Eyebrow>
              <h1 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                {titulo}
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                {subtitulo}
              </p>
              {buttons}
            </div>
            <Art src={imagen} alt={textoAlternativo} seed={3} ratio="21/9" className="mt-16 rounded-2xl" />
          </div>
        </section>
      );
    }

    return (
      <section className="px-5 pb-20 pt-14 sm:px-8 md:pb-28 md:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.05fr_1fr] md:gap-16">
          <div>
            <Eyebrow>{etiqueta}</Eyebrow>
            <h1 className="font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              {titulo}
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">{subtitulo}</p>
            {buttons}
          </div>
          <Art src={imagen} alt={textoAlternativo} seed={0} ratio="4/5" className="rounded-2xl" />
        </div>
      </section>
    );
  },
};
