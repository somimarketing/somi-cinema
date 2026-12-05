/** Block catalog grouped as it appears in the editor sidebar. Pure data, safe to import anywhere. */
export const categories = {
  encabezado: { title: "Encabezado", components: ["Navegacion", "Portada"] },
  contenido: { title: "Contenido", components: ["Cifras", "Historia", "Servicios", "Galeria"] },
  venta: { title: "Venta", components: ["ListaPrecios", "PreguntasFrecuentes", "WhatsApp"] },
  cierre: { title: "Cierre", components: ["Ubicacion", "PiePagina"] },
};

export const blockCount = Object.values(categories).reduce((n, c) => n + c.components.length, 0);
