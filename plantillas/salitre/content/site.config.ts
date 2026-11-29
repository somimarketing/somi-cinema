/**
 * site.config.ts · Plantilla "Salitre" (restaurante de mar)
 * ---------------------------------------------------------------
 * Todo el contenido del sitio vive aquí: textos, imágenes, colores,
 * tipografías, enlaces, carta y reservaciones.
 * Para convertir la plantilla en el sitio de un cliente, edita solo
 * este archivo. Busca "[DATO]" para encontrar cada dato pendiente. En la vista de
 * muestra cada uno lleva un valor de ejemplo ficticio, marcado "// [DATO] ejemplo".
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

export const site = {
  meta: {
    title: "Salitre · Cocina del mar",
    description: "Cocina del mar a la brasa, frente al agua. Reserva tu mesa.",
    locale: "es_MX",
    url: "https://salitre.example", // [DATO] ejemplo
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
    whatsapp: "", // [DATO] ejemplo: vacío, el botón abre WhatsApp para elegir contacto
    phone: "55 0000 0000", // [DATO] ejemplo
    email: "reservas@salitre.example", // [DATO] ejemplo
    instagram: { label: "@salitre.ejemplo", href: "#" }, // [DATO] ejemplo
    address: ["Malecón de ejemplo 100", "Colonia Centro, ciudad de ejemplo, Sonora"], // [DATO] ejemplo
    mapsUrl: "#lugar", // [DATO] ejemplo: enlace a Google Maps
    /** Zona horaria para el reloj de la portada. */
    timeZone: "America/Hermosillo",
    hours: [
      { days: "Martes a jueves", time: "13:00 a 22:00" }, // [DATO] ejemplo
      { days: "Viernes y sábado", time: "13:00 a 23:30" }, // [DATO] ejemplo
      { days: "Domingo", time: "13:00 a 19:00" }, // [DATO] ejemplo
      { days: "Lunes", time: "Cerrado" }, // [DATO] ejemplo
    ],
  },

  hero: {
    image: images.cielo,
    label: "Cocina del mar a la brasa",
    lines: ["Del golfo", "a la mesa,"],
    linesEmphasis: "al caer el sol.",
    text: "Pescado entero, mezquite y la mesa frente al agua. Cocina del mar para quedarse hasta tarde.",
    openNote: "Hoy abrimos a las 13:00", // [DATO] ejemplo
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
    footnote: "Carta de ejemplo para la plantilla. Platillos y precios en MXN.", // [DATO] ejemplo
    pdf: { label: "Descargar carta completa", href: "#" }, // [DATO] ejemplo: enlace al PDF
    sections: [
      {
        id: "crudos",
        title: "Crudos",
        dishes: [
          { name: "Aguachile verde", note: "Camarón, chiltepín, pepino y cebolla morada", price: "$245", image: images.aguachile }, // [DATO] ejemplo
          { name: "Ostiones del día", note: "Limón, salsa de la casa y hielo", price: "$260", image: images.ostiones }, // [DATO] ejemplo
          { name: "Ceviche de sierra", note: "Pepino, cilantro y tostada de maíz", price: "$210", image: images.ceviche }, // [DATO] ejemplo
          { name: "Tiradito de callo", note: "Aceite de chile seco, sal de mar y cítricos", price: "$280", image: images.emplatado }, // [DATO] ejemplo
        ],
      },
      {
        id: "brasas",
        title: "Brasas",
        dishes: [
          { name: "Pescado zarandeado", note: "Pieza entera al mezquite, para compartir", price: "$590", image: images.brasa }, // [DATO] ejemplo
          { name: "Pulpo a la leña", note: "Salsa de chiles tatemados y hojas verdes", price: "$420", image: images.pulpo }, // [DATO] ejemplo
          { name: "Filete del día", note: "Mantequilla de ajo negro y verduras asadas", price: "$360", image: images.pescado }, // [DATO] ejemplo
          { name: "Camarón gigante", note: "Abierto a la mitad, ajo y perejil", price: "$480", image: images.chef }, // [DATO] ejemplo
        ],
      },
      {
        id: "barra",
        title: "Barra",
        dishes: [
          { name: "Coctel de la casa", note: "Bacanora, toronja y sal de chiltepín", price: "$175", image: images.coctel }, // [DATO] ejemplo
          { name: "Vino blanco por copa", note: "Selección de la semana", price: "$150", image: images.velaCopas }, // [DATO] ejemplo
          { name: "Cerveza artesanal", note: "Pregunta por la de temporada", price: "$95", image: images.terraza }, // [DATO] ejemplo
        ],
      },
      {
        id: "postres",
        title: "Postres",
        dishes: [
          { name: "Postre de temporada", note: "Pregunta por el de la semana", price: "$140", image: images.velas }, // [DATO] ejemplo
          { name: "Café de olla", note: "Canela y piloncillo", price: "$55", image: images.mesaNoche }, // [DATO] ejemplo
        ],
      },
    ] as MenuSection[],
  },

  place: {
    label: "El lugar",
    title: "Frente al *agua*",
    text: "Terraza abierta al mar, salón interior y una barra larga para la espera. Llega antes del atardecer.",
    hero: images.cerro,
    caption: "Ciudad de ejemplo, Sonora", // [DATO] ejemplo
    gallery: [images.terraza, images.playa, images.salon],
    facts: [
      { label: "Capacidad", value: "80 personas" }, // [DATO] ejemplo
      { label: "Terraza", value: "Frente al mar, 40 lugares" }, // [DATO] ejemplo
      { label: "Estacionamiento", value: "Propio, sin costo" }, // [DATO] ejemplo
    ],
  },

  kitchen: {
    label: "La cocina",
    title: "Poca técnica a la vista.\n*Mucho oficio* detrás.",
    paragraphs: [
      "La cocina trabaja con producto entero, fuego vivo y recetas que se dejan cambiar por la temporada.",
      "El zarandeado se hace como lo hacía la familia en la playa: pescado del día, leña de mezquite y paciencia.", // [DATO] ejemplo: historia del chef o de la familia
    ],
    signature: "Chef Tomás Arce", // [DATO] ejemplo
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
    groups: "Eventos privados y grupos grandes: escríbenos con una semana de anticipación.", // [DATO] ejemplo
  },

  footer: {
    note: "Hecho con Somi XL",
    privacy: { label: "Aviso de privacidad", href: "#" }, // [DATO] ejemplo: enlace al aviso
    credits: "Fotos de referencia: Pexels",
  },
};

export type Site = typeof site;
export { images };
