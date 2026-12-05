import type { ComponentConfig } from "@puckeditor/core";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section, SectionHeading } from "@/components/site/section";
import { anchorField, siNo } from "@/components/site/fields";
import { cn } from "@/lib/utils";

/* Lista de precios */

export type ListaPreciosProps = {
  ancla: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  items: { nombre: string; descripcion: string; precio: string; destacado: "si" | "no" }[];
  textoDestacado: string;
  nota: string;
};

export const ListaPrecios: ComponentConfig<ListaPreciosProps> = {
  label: "Lista de precios",
  fields: {
    ancla: anchorField,
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    descripcion: { type: "textarea", label: "Descripción" },
    items: {
      type: "array",
      label: "Productos o servicios",
      arrayFields: {
        nombre: { type: "text", label: "Nombre" },
        descripcion: { type: "text", label: "Descripción" },
        precio: { type: "text", label: "Precio" },
        destacado: siNo("Destacar"),
      },
      defaultItemProps: { nombre: "Nuevo producto", descripcion: "", precio: "$0", destacado: "no" },
      getItemSummary: (item) => item.nombre || "Producto",
    },
    textoDestacado: { type: "text", label: "Texto de la etiqueta destacada" },
    nota: { type: "text", label: "Nota al pie" },
  },
  defaultProps: {
    ancla: "precios",
    etiqueta: "Precios",
    titulo: "Precios claros, sin sorpresas.",
    descripcion: "",
    items: [
      { nombre: "Opción básica", descripcion: "Lo esencial para empezar.", precio: "$500", destacado: "no" },
      { nombre: "Opción completa", descripcion: "La que más eligen nuestros clientes.", precio: "$900", destacado: "si" },
    ],
    textoDestacado: "Favorito",
    nota: "Precios en pesos mexicanos.",
  },
  render: ({ ancla, etiqueta, titulo, descripcion, items, textoDestacado, nota }) => (
    <Section id={ancla} tone="muted">
      <SectionHeading etiqueta={etiqueta} titulo={titulo} descripcion={descripcion} />
      <div className="mt-14 grid gap-x-16 gap-y-9 md:grid-cols-2">
        {items?.map((item, i) => (
          <div key={i}>
            <div className="flex items-baseline gap-3">
              <h3 className="font-display text-xl tracking-tight md:text-2xl">{item.nombre}</h3>
              {item.destacado === "si" && textoDestacado && (
                <Badge className="translate-y-[-2px]">{textoDestacado}</Badge>
              )}
              <span aria-hidden className="mx-1 flex-1 translate-y-[-4px] border-b border-dotted border-foreground/30" />
              <span className="font-medium tabular-nums">{item.precio}</span>
            </div>
            {item.descripcion && (
              <p className="mt-1.5 max-w-sm text-muted-foreground">{item.descripcion}</p>
            )}
          </div>
        ))}
      </div>
      {nota && <p className="mt-12 text-sm text-muted-foreground">{nota}</p>}
    </Section>
  ),
};

/* Preguntas frecuentes */

export type PreguntasProps = {
  ancla: string;
  etiqueta: string;
  titulo: string;
  items: { pregunta: string; respuesta: string }[];
};

export const PreguntasFrecuentes: ComponentConfig<PreguntasProps> = {
  label: "Preguntas frecuentes",
  fields: {
    ancla: anchorField,
    etiqueta: { type: "text", label: "Etiqueta superior" },
    titulo: { type: "textarea", label: "Título" },
    items: {
      type: "array",
      label: "Preguntas",
      arrayFields: {
        pregunta: { type: "text", label: "Pregunta" },
        respuesta: { type: "textarea", label: "Respuesta" },
      },
      defaultItemProps: { pregunta: "Nueva pregunta", respuesta: "Respuesta corta y directa." },
      getItemSummary: (item) => item.pregunta || "Pregunta",
    },
  },
  defaultProps: {
    ancla: "preguntas",
    etiqueta: "Preguntas frecuentes",
    titulo: "Lo que todos preguntan.",
    items: [
      { pregunta: "¿Cómo puedo contratar?", respuesta: "Escríbenos por WhatsApp y te respondemos el mismo día." },
      { pregunta: "¿Qué formas de pago aceptan?", respuesta: "Efectivo, tarjeta y transferencia." },
    ],
  },
  render: ({ ancla, etiqueta, titulo, items }) => (
    <Section id={ancla}>
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:gap-20">
        <SectionHeading etiqueta={etiqueta} titulo={titulo} />
        <Accordion type="single" collapsible defaultValue="item-0" className="border-t border-border">
          {items?.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="border-border">
              <AccordionTrigger className="py-6 text-base font-medium hover:no-underline md:text-lg">
                {item.pregunta}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base leading-relaxed text-muted-foreground">
                {item.respuesta}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  ),
};

/* Llamado a WhatsApp */

export type WhatsAppProps = {
  ancla: string;
  titulo: string;
  texto: string;
  botonTexto: string;
  telefono: string;
  mensaje: string;
  fondo: "principal" | "suave";
};

export function whatsappHref(telefono: string, mensaje: string) {
  const digits = (telefono || "").replace(/\D/g, "");
  const text = mensaje ? `?text=${encodeURIComponent(mensaje)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export const WhatsApp: ComponentConfig<WhatsAppProps> = {
  label: "Llamado a WhatsApp",
  fields: {
    ancla: anchorField,
    titulo: { type: "textarea", label: "Título" },
    texto: { type: "textarea", label: "Texto" },
    botonTexto: { type: "text", label: "Texto del botón" },
    telefono: { type: "text", label: "WhatsApp con lada (ej. 52 622 123 4567)" },
    mensaje: { type: "textarea", label: "Mensaje que llega escrito" },
    fondo: {
      type: "radio",
      label: "Fondo",
      options: [
        { label: "Color principal", value: "principal" },
        { label: "Suave", value: "suave" },
      ],
    },
  },
  defaultProps: {
    ancla: "contacto",
    titulo: "¿Listo para empezar?",
    texto: "Escríbenos y te respondemos hoy mismo.",
    botonTexto: "Escribir por WhatsApp",
    telefono: "",
    mensaje: "Hola, vi su página y quiero más información.",
    fondo: "principal",
  },
  render: ({ ancla, titulo, texto, botonTexto, telefono, mensaje, fondo }) => (
    <section id={ancla || undefined} className="scroll-mt-20 px-5 py-16 sm:px-8 md:py-20">
      <div
        className={cn(
          "mx-auto flex max-w-6xl flex-col items-start justify-between gap-10 rounded-2xl px-8 py-14 md:flex-row md:items-end md:px-14 md:py-16",
          fondo === "principal" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
        )}
      >
        <div className="max-w-xl">
          <h2 className="font-display text-4xl leading-[1.05] tracking-tight md:text-5xl">{titulo}</h2>
          <p className={cn("mt-5 text-lg leading-relaxed", fondo === "principal" ? "opacity-80" : "text-muted-foreground")}>
            {texto}
          </p>
        </div>
        <Button
          asChild
          size="lg"
          className={cn(
            "h-12 shrink-0 px-6 text-base",
            fondo === "principal" && "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
          )}
        >
          <a href={whatsappHref(telefono, mensaje)} target="_blank" rel="noopener noreferrer">
            <MessageCircle />
            {botonTexto}
          </a>
        </Button>
      </div>
    </section>
  ),
};
