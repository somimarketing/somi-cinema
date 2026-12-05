import type { ReactNode } from "react";
import type { Config, Dictionary } from "@puckeditor/core";
import { Navegacion, Portada } from "./blocks/header";
import { Cifras, Galeria, Historia, Servicios } from "./blocks/content";
import { ListaPrecios, PreguntasFrecuentes, WhatsApp } from "./blocks/sales";
import { PiePagina, Ubicacion } from "./blocks/closing";
import { categories } from "./meta";
import {
  fontPairs,
  palettes,
  radii,
  themeStyle,
  type FontKey,
  type PaletteKey,
  type RadiusKey,
} from "@/lib/themes";

export type RootProps = {
  titulo: string;
  paleta: PaletteKey;
  tipografia: FontKey;
  esquinas: RadiusKey;
};

export const config: Config = {
  root: {
    label: "Página",
    fields: {
      titulo: { type: "text", label: "Título de la página" },
      paleta: {
        type: "select",
        label: "Paleta",
        options: Object.entries(palettes).map(([value, p]) => ({ value, label: p.label })),
      },
      tipografia: {
        type: "select",
        label: "Tipografía",
        options: Object.entries(fontPairs).map(([value, f]) => ({ value, label: f.label })),
      },
      esquinas: {
        type: "radio",
        label: "Esquinas",
        options: Object.entries(radii).map(([value, r]) => ({ value, label: r.label })),
      },
    },
    defaultProps: {
      titulo: "Mi sitio",
      paleta: "arena",
      tipografia: "editorial",
      esquinas: "suave",
    },
    render: ({ children, ...props }: { children?: ReactNode; [key: string]: unknown }) => {
      const { paleta, tipografia, esquinas } = props as unknown as RootProps;
      return (
        <div className="xl-site" style={themeStyle({ paleta, tipografia, esquinas })}>
          {children}
        </div>
      );
    },
  },
  categories,
  components: {
    Navegacion,
    Portada,
    Cifras,
    Historia,
    Servicios,
    Galeria,
    ListaPrecios,
    PreguntasFrecuentes,
    WhatsApp,
    Ubicacion,
    PiePagina,
  },
};

/** Puck editor interface in Spanish */
export const dictionary: Dictionary = {
  "header-publish": "Publicar",
  "header-undo": "deshacer",
  "header-redo": "rehacer",
  "header-toggle-leftsidebar": "Mostrar u ocultar panel izquierdo",
  "header-toggle-rightsidebar": "Mostrar u ocultar panel derecho",
  "header-toggle-menubar": "Mostrar u ocultar menú",
  "action-selectparent": "Seleccionar contenedor",
  "action-drag": "Arrastra para mover",
  "action-duplicate": "Duplicar",
  "action-delete": "Eliminar",
  "label-page": "Página",
  "label-component": "Bloque",
  "outline-empty": "Sin bloques",
  "outline-item-collapse": "Contraer",
  "outline-item-expand": "Expandir",
  "outline-header-title": "Estructura",
  "outline-header-collapseall": "Contraer todo",
  "outline-item-duplicate": "Duplicar",
  "outline-item-delete": "Eliminar",
  "drawer-category-collapse": "Contraer {title}",
  "drawer-category-expand": "Expandir {title}",
  "drawer-category-other": "Otros",
  "canvas-noconfig": "No hay configuración para {type}",
  "field-readonly": "Solo lectura",
  "field-arrayitem-summary": "Elemento {index}",
  "field-arrayitem-duplicate": "Duplicar",
  "field-arrayitem-delete": "Eliminar",
  "field-external-selectdata": "Seleccionar datos",
  "field-external-search": "Buscar",
  "field-external-togglefilters": "Mostrar filtros",
  "field-external-item": "Elemento externo",
  "field-external-result-singular": "{count} resultado",
  "field-external-result-plural": "{count} resultados",
  "viewport-zoom-in": "Acercar",
  "viewport-zoom-out": "Alejar",
  "viewport-zoom-auto": "{zoom}% auto",
  "viewport-toggle-menu": "Menú de vista",
  "viewport-switch": "Cambiar a vista {label}",
  "viewport-switch-default": "Cambiar vista",
  "plugin-blocks": "Bloques",
  "plugin-outline": "Estructura",
  "plugin-fields": "Ajustes",
  "plugin-components": "Bloques",
  "layout-maximize": "maximizar",
  "layout-minimize": "minimizar",
  "loader-loading": "cargando",
};

export const viewports = [
  { width: 390, height: "auto" as const, label: "Móvil", icon: "Smartphone" as const },
  { width: 820, height: "auto" as const, label: "Tableta", icon: "Tablet" as const },
  { width: 1360, height: "auto" as const, label: "Escritorio", icon: "Monitor" as const },
];
