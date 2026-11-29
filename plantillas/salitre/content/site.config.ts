/**
 * site.config.ts · Plantilla "Salitre" (restaurante de mar)
 * ---------------------------------------------------------------
 * Todo el contenido del sitio vive aquí: textos, imágenes, colores,
 * tipografías, enlaces, carta y reservaciones.
 * Para convertir la plantilla en el sitio de un cliente, edita solo
 * este archivo. Busca "[DATO]" para encontrar cada dato pendiente.
 *
 * "Salitre" es un nombre de muestra para la plantilla. Cámbialo en
 * brand.name por el nombre real del restaurante.
 *
 * Títulos: *palabra* se muestra en itálica y \n hace salto de línea.
 *
 * Imágenes: rutas locales (/images/archivo.jpg dentro de /public) o
 * URLs de images.pexels.com. Guarda width y height reales.
 * Las fotos actuales son de Pexels (licencia libre, crédito en "credit").
 * Sustitúyelas por fotos del restaurante en cuanto existan.
 * ---------------------------------------------------------------
 */

export type SiteImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit?: string;
};

// En la vista estática de Somi el sitio vive bajo un subdirectorio; en tu sitio queda vacío.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const photo = (file: string, alt: string, width: number, height: number, credit?: string): SiteImage => ({
  src: `${base}/images/${file}`,
  alt,
  width,
  height,
  credit,
});

/* ------------------------------ Fotos ------------------------------ */
const images = {
  cielo: photo("cielo-atardecer.webp", "Cielo rojo y naranja sobre el mar al caer la tarde", 1600, 1066, "Fernando Romero en Pexels · pexels.com/photo/16358990"),
  cerro: photo("cerro-bahia.webp", "Cerro de roca junto a una bahía de agua azul en el desierto", 1600, 1096, "Juan Barragán en Pexels · pexels.com/photo/7799763"),
  costa: photo("costa-aerea.webp", "Vista aérea de una costa desértica con agua turquesa", 1600, 1200, "Pexels · pexels.com/photo/12334210"),
  lancha: photo("lancha-bruma.webp", "Barco pesquero en el mar entre la bruma de la mañana", 1600, 1066, "Ellie Burgin en Pexels · pexels.com/photo/23856838"),
  hielo: photo("huachinango-hielo.webp", "Huachinangos rojos frescos sobre hielo", 1600, 1168, "Pexels · pexels.com/photo/5673669"),
  brasa: photo("brasa-humo.webp", "Pescados a la parrilla sobre brasas con humo", 1600, 1066, "Vladimir Srajber en Pexels · pexels.com/photo/34206383"),
  mesaNoche: photo("mesa-noche.webp", "Mesa puesta de noche con velas, copas y luces al fondo", 1066, 1600, "Pexels · pexels.com/photo/21775089"),
  aguachile: photo("aguachile.webp", "Aguachile de camarón servido en molcajete de piedra con limón", 898, 1600, "Ximena Savage en Pexels · pexels.com/photo/38894743"),
  ostiones: photo("ostiones.webp", "Fila de ostiones frescos sobre una superficie oscura", 1600, 1066, "Mark Lommers en Pexels · pexels.com/photo/14975772"),
  pescado: photo("pescado-entero.webp", "Pescado entero a la parrilla con hierbas y limón", 1200, 1600, "Masuma Rahaman en Pexels · pexels.com/photo/37534684"),
  pulpo: photo("pulpo.webp", "Pulpo a la parrilla con salsa roja y hojas verdes", 1066, 1600, "Pexels · pexels.com/photo/39022480"),
  ceviche: photo("ceviche.webp", "Ceviche de camarón con pepino en plato azul", 1360, 1600, "César O'neill en Pexels · pexels.com/photo/39440908"),
  emplatado: photo("emplatado.webp", "Manos de cocinero emplatando mariscos en una cocina", 1600, 1066, "Rachel Claire en Pexels · pexels.com/photo/8112244"),
  coctel: photo("coctel.webp", "Coctel claro en copa sobre una mesa al sol", 1066, 1600, "Pexels · pexels.com/photo/27585455"),
  chef: photo("chef-detalle.webp", "Cocinero con guantes terminando un platillo con pinzas", 1280, 1600, "Andrea Mosti en Pexels · pexels.com/photo/15476268"),
  terraza: photo("terraza-ocaso.webp", "Terraza con mesas frente al mar al atardecer", 1066, 1600, "Pexels · pexels.com/photo/18664734"),
  playa: photo("playa-velas.webp", "Cena en la playa con velas y sombrilla de palma al ocaso", 900, 1600, "Pexels · pexels.com/photo/34973493"),
  salon: photo("salon-mar.webp", "Salón con lámparas colgantes y ventanales hacia el mar", 1066, 1600, "Pexels · pexels.com/photo/15427733"),
  velas: photo("velas.webp", "Mesa larga iluminada con velas durante una cena", 898, 1600, "Pexels · pexels.com/photo/33802952"),
  velaCopas: photo("vela-copas.webp", "Velas encendidas junto a copas de cristal", 1066, 1600, "Pexels · pexels.com/photo/6154067"),
};

/* ------------------------------ Carta ------------------------------ */
export type Dish = {
  name: string;
  note: string;
  /** Precio en texto libre, por ejemplo "$000". */
  price: string;
  image?: SiteImage;
};

export type MenuSection = { id: string; title: string; dishes: Dish[] };

const P = "[DATO]"; // precio pendiente

export const site = {
  meta: {
    title: "Salitre · Cocina del mar",
    description: "Cocina del mar a la brasa, frente al agua. Reserva tu mesa.",
    locale: "es_MX",
    url: "https://[DATO]",
  },

  brand: {
    name: "Salitre",
    tagline: "Cocina del mar",
  },

  /** Colores. Cambia aquí y se actualiza todo el sitio. */
  colors: {
    night: "#0E1412", // fondo principal oscuro
    nightSoft: "#16201D", // superficies oscuras
    salt: "#EEE7DA", // papel claro y texto sobre oscuro
    saltDeep: "#E2D9C8", // papel en sombra
    ink: "#141210", // texto sobre claro
    ember: "#D2552F", // acento brasa, solo detalles
    tide: "#8FA39B", // texto secundario sobre oscuro
  },

  /**
   * Tipografías. Cada URL de stylesheets se carga con <link>: un kit de
   * Adobe Fonts (requiere autorizar el dominio del sitio en el kit) y
   * Google Fonts como respaldo libre. La primera familia disponible gana.
   */
  fonts: {
    stylesheets: [
      "https://use.typekit.net/yxy1zur.css",
      "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@200..600&family=Instrument+Sans:wght@400..600&display=swap",
    ],
    display: '"neue-haas-grotesk-display", "Inter Tight", "Helvetica Neue", Arial, sans-serif',
    text: '"Instrument Sans", "Helvetica Neue", Arial, sans-serif',
    /** Peso de titulares y nombre. */
    displayWeight: 500,
    /** Acento (*palabra* en los títulos): mismo grotesk, más ligero. */
    accentWeight: 200,
    accentStyle: "normal",
  },

  nav: [
    { label: "La carta", href: "#carta" },
    { label: "El lugar", href: "#lugar" },
    { label: "La cocina", href: "#cocina" },
    { label: "Reservar", href: "#reservar" },
  ],

  contact: {
    /** WhatsApp con lada, solo números. Ejemplo: 526221234567 */
    whatsapp: "[DATO]",
    phone: "[DATO] Teléfono",
    email: "[DATO] Correo",
    instagram: { label: "[DATO] @usuario", href: "https://instagram.com/" },
    address: ["[DATO] Calle y número", "[DATO] Colonia, ciudad, estado"],
    mapsUrl: "https://maps.google.com/?q=[DATO]",
    /** Zona horaria para el reloj de la portada. */
    timeZone: "America/Hermosillo",
    hours: [
      { days: "Martes a jueves", time: "[DATO]" },
      { days: "Viernes y sábado", time: "[DATO]" },
      { days: "Domingo", time: "[DATO]" },
      { days: "Lunes", time: "[DATO]" },
    ],
  },

  hero: {
    image: images.cielo,
    label: "Cocina del mar a la brasa",
    lines: ["Del golfo", "a la mesa,"],
    linesEmphasis: "al caer el sol.",
    text: "Pescado entero, mezquite y la mesa frente al agua. Cocina del mar para quedarse hasta tarde.",
    openNote: "Hoy abrimos a las [DATO]",
    cta: { label: "Reservar mesa", href: "#reservar" },
  },

  intro: {
    label: "La casa",
    /** Frase que se ilumina palabra por palabra al hacer scroll. Las {img:n} insertan fotos pequeñas. */
    text: "Cocinamos lo que trae el mar {img:0} con fuego de leña, sal de grano y poca prisa. Una mesa larga frente al agua {img:1} para quedarse hasta que se apague la última vela.",
    inlineImages: [images.hielo, images.ostiones],
    note: "Ajusta esta frase a la historia real de la casa.",
  },

  /** Recorrido horizontal: del agua a la mesa. */
  journey: {
    label: "Del agua a la mesa",
    title: "Un día en *cuatro* tiempos",
    chapters: [
      { time: "Madrugada", title: "La lancha", text: "El día empieza en el agua, antes que en la cocina.", image: images.lancha },
      { time: "Mañana", title: "El hielo", text: "Pescado entero, ojo brillante, escogido pieza por pieza.", image: images.hielo },
      { time: "Tarde", title: "La brasa", text: "Mezquite encendido desde temprano. El humo hace la mitad del trabajo.", image: images.brasa },
      { time: "Noche", title: "La mesa", text: "Velas, vino blanco y el mar oscuro al fondo.", image: images.mesaNoche },
    ],
  },

  menu: {
    label: "La carta",
    title: "Lo que\nhay *hoy*",
    intro: "Carta de temporada. Cambia según lo que entregue el mar.",
    footnote: "Carta de ejemplo para la plantilla. Platillos y precios en MXN: [DATO]",
    pdf: { label: "Descargar carta completa", href: "#" /* [DATO] enlace al PDF */ },
    sections: [
      {
        id: "crudos",
        title: "Crudos",
        dishes: [
          { name: "Aguachile verde", note: "Camarón, chiltepín, pepino y cebolla morada", price: P, image: images.aguachile },
          { name: "Ostiones del día", note: "Limón, salsa de la casa y hielo", price: P, image: images.ostiones },
          { name: "Ceviche de sierra", note: "Pepino, cilantro y tostada de maíz", price: P, image: images.ceviche },
          { name: "Tiradito de callo", note: "Aceite de chile seco, sal de mar y cítricos", price: P, image: images.emplatado },
        ],
      },
      {
        id: "brasas",
        title: "Brasas",
        dishes: [
          { name: "Pescado zarandeado", note: "Pieza entera al mezquite, para compartir", price: P, image: images.brasa },
          { name: "Pulpo a la leña", note: "Salsa de chiles tatemados y hojas verdes", price: P, image: images.pulpo },
          { name: "Filete del día", note: "Mantequilla de ajo negro y verduras asadas", price: P, image: images.pescado },
          { name: "Camarón gigante", note: "Abierto a la mitad, ajo y perejil", price: P, image: images.chef },
        ],
      },
      {
        id: "barra",
        title: "Barra",
        dishes: [
          { name: "Coctel de la casa", note: "Bacanora, toronja y sal de chiltepín", price: P, image: images.coctel },
          { name: "Vino blanco por copa", note: "Selección de la semana", price: P, image: images.velaCopas },
          { name: "Cerveza artesanal", note: "Pregunta por la de temporada", price: P, image: images.terraza },
        ],
      },
      {
        id: "postres",
        title: "Postres",
        dishes: [
          { name: "Postre de temporada", note: "[DATO] Descripción", price: P, image: images.velas },
          { name: "Café de olla", note: "Canela y piloncillo", price: P, image: images.mesaNoche },
        ],
      },
    ] as MenuSection[],
  },

  place: {
    label: "El lugar",
    title: "Frente al *agua*",
    text: "Terraza abierta al mar, salón interior y una barra larga para la espera. Llega antes del atardecer.",
    hero: images.cerro,
    caption: "[DATO] Ciudad, estado",
    gallery: [images.terraza, images.playa, images.salon],
    facts: [
      { label: "Capacidad", value: "[DATO] personas" },
      { label: "Terraza", value: "[DATO]" },
      { label: "Estacionamiento", value: "[DATO]" },
    ],
  },

  kitchen: {
    label: "La cocina",
    title: "Poca técnica a la vista.\n*Mucho oficio* detrás.",
    paragraphs: [
      "La cocina trabaja con producto entero, fuego vivo y recetas que se dejan cambiar por la temporada.",
      "[DATO] Breve historia del chef o de la familia detrás del restaurante.",
    ],
    signature: "Chef [DATO] Nombre",
    images: [images.chef, images.emplatado],
  },

  reserve: {
    label: "Reservar",
    title: "Aparta tu *mesa*",
    text: "Escríbenos por WhatsApp con tu fecha y número de personas. Confirmamos en cuanto revisemos disponibilidad.",
    image: images.velaCopas,
    times: ["13:00", "14:30", "16:00", "18:00", "19:30", "21:00"],
    maxGuests: 12,
    /** Cuántos días hacia adelante se pueden elegir. */
    daysAhead: 30,
    button: "Enviar por WhatsApp",
    groups: "Eventos privados y grupos grandes: [DATO]",
  },

  footer: {
    note: "Hecho con Somi XL",
    privacy: { label: "Aviso de privacidad", href: "#" /* [DATO] */ },
    credits: "Fotos de referencia: Pexels",
  },
};

export type Site = typeof site;
export { images };
