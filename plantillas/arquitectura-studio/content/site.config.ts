/**
 * site.config.ts
 * ---------------------------------------------------------------
 * Todo el contenido del sitio vive aquí: textos, imágenes, colores,
 * tipografías, navegación, contacto y proyectos.
 * Para convertir la plantilla en el sitio de un cliente, edita solo
 * este archivo. Busca "[DATO]" para encontrar cada dato pendiente.
 * En la vista de muestra cada [DATO] lleva un valor de ejemplo ficticio,
 * marcado "// [DATO] ejemplo": nombres, proyectos, cifras y contacto son
 * inventados. Cámbialos todos por los datos reales del estudio.
 *
 * Imágenes: puedes usar rutas locales (/images/archivo.webp dentro de
 * /public) o URLs remotas de images.unsplash.com. Para otro dominio,
 * agrégalo en next.config.ts > images.remotePatterns.
 * ---------------------------------------------------------------
 */

export type SiteImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Crédito de la foto (Pexels). Bórralo cuando uses fotos del cliente. */
  credit?: string;
};

export type Project = {
  slug: string;
  title: string;
  /** Palabra del título que se muestra en itálica serif. Opcional. */
  emphasis?: string;
  typology: string;
  location: string;
  year: string;
  area: string;
  status: string;
  summary: string;
  body: string[];
  cover: SiteImage;
  gallery: SiteImage[];
};

// Prefijo de la vista estática (SOMI_VISTA=1); vacío en la app normal.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const img = (
  file: string,
  alt: string,
  width: number,
  height: number,
  credit?: string,
): SiteImage => ({ src: `${base}/images/${file}`, alt, width, height, credit });

/* ---------- Imágenes (fotos de Pexels, libres para uso comercial) ---------- */
const images = {
  heroLadera: img("hero-ladera.webp", "Casa de concreto sobre una ladera con flores silvestres y montañas al fondo", 1600, 1068, "Lachlan Wang / Pexels"),
  miradorCover: img("mirador-cover.webp", "Casa de planta abierta con muro de piedra frente a un prado", 1280, 1600, "João Emanuel / Pexels"),
  miradorCampo: img("mirador-campo.webp", "Volumen de concreto rodeado de campos verdes y árboles", 1334, 1600, "Maverick Frame / Pexels"),
  luzConcreto: img("luz-concreto.webp", "Luz del sol que entra por una ventana a un cuarto de concreto", 1258, 1600, "Zac Taheriyan / Pexels"),
  muroCactus: img("muro-cactus.webp", "Cactus frente a un muro de tierra de tono cálido", 1600, 1067, "Nafal Haldis / Pexels"),
  pilotesCover: img("pilotes-cover.webp", "Casa de concreto sobre pilotes en un paisaje rocoso y verde", 1360, 1600, "Maverick Frame / Pexels"),
  pilotesAcceso: img("pilotes-acceso.webp", "Casa escalonada en varios niveles con acceso vehicular", 1067, 1600, "Alina Scheck / Pexels"),
  galeriaInterior: img("galeria-interior.webp", "Interior de concreto aparente con luz cenital", 1200, 1600, "Kirill / Pexels"),
  patioCover: img("patio-cover.webp", "Edificios de concreto bajo un cielo despejado", 1067, 1600, "Peter Mollner / Pexels"),
  patioBlanco: img("patio-blanco.webp", "Edificio blanco bajo un cielo azul", 1067, 1600, "Victor / Pexels"),
  patioVolumen: img("patio-volumen.webp", "Volúmenes escalonados de concreto gris", 1263, 1600, "Simone Hutsch / Pexels"),
  pabellonCover: img("pabellon-cover.webp", "Voladizo de concreto sobre un cielo claro", 1600, 1067, "Lukas S / Pexels"),
  pabellonEscalera: img("pabellon-escalera.webp", "Escalera de concreto blanco junto a un muro", 1600, 1071, "Rubén García / Pexels"),
  pabellonMuro: img("pabellon-muro.webp", "Luz suave sobre un muro blanco", 1067, 1600, "H&CO / Pexels"),
  sombraLineas: img("sombra-lineas.webp", "Sombras lineales proyectadas sobre un muro", 1600, 1200, "Junion / Pexels"),
  barroCover: img("barro-cover.webp", "Edificio de tierra color terracota bajo un cielo azul", 1067, 1600, "Mathieu Gauzy / Pexels"),
  barroPuertas: img("barro-puertas.webp", "Construcción de tierra con puertas azules", 1600, 1067, "Baptiste Riethmann / Pexels"),
  galeriaSenal: img("galeria-senal.webp", "Muro de concreto con señalética", 1600, 1096, "Dorsa Masghati / Pexels"),
  pasilloSombra: img("pasillo-sombra.webp", "Pasillo de concreto con columnas y sombras largas", 1600, 1067, "İrfan Simsar / Pexels"),
  maquetaBlanca: img("maqueta-blanca.webp", "Maqueta blanca de una casa sobre una mesa de trabajo", 1600, 1067, "Fernando Andrade / Pexels"),
  maquetaTerraza: img("maqueta-terraza.webp", "Maqueta de una casa con terraza", 1600, 1067, "Fernando Andrade / Pexels"),
  maquetaNoche: img("maqueta-noche.webp", "Maqueta de madera iluminada sobre fondo oscuro", 1600, 1067, "Marsumilae / Pexels"),
  interiorNicho: img("interior-nicho.webp", "Interior sereno con mesa baja y planta", 1200, 1600, "Hà Nguyễn / Pexels"),
  sombraArbol: img("sombra-arbol.webp", "Sombra de un árbol sobre un muro claro", 1600, 1102, "Jerry She / Pexels"),
};

/* ---------------------------- Proyectos ---------------------------- */
const projects: Project[] = [
  {
    slug: "casa-mirador",
    title: "Casa mirador",
    emphasis: "mirador",
    typology: "Vivienda unifamiliar",
    location: "San Carlos, Sonora", // [DATO] ejemplo
    year: "2024", // [DATO] ejemplo
    area: "320 m²", // [DATO] ejemplo
    status: "Construida", // [DATO] ejemplo
    summary: "Una casa baja que se abre al prado y deja que el horizonte haga de fachada.",
    body: [
      "La casa se tiende sobre el terreno en una sola planta. Un muro de piedra local ordena el acceso y protege del viento; del otro lado, todo se abre hacia el paisaje.",
      // [DATO] confirmar la estrategia bioclimática con el cliente.
      "Los espacios de día miran al sur y se protegen con un alero profundo. La luz entra rasante en invierno y se queda afuera en verano.",
    ],
    cover: images.miradorCover,
    gallery: [images.miradorCampo, images.luzConcreto, images.muroCactus],
  },
  {
    slug: "casa-pilotes",
    title: "Casa sobre pilotes",
    emphasis: "pilotes",
    typology: "Vivienda unifamiliar",
    location: "Álamos, Sonora", // [DATO] ejemplo
    year: "2023", // [DATO] ejemplo
    area: "210 m²", // [DATO] ejemplo
    status: "Construida", // [DATO] ejemplo
    summary: "Un volumen ligero que toca el terreno en pocos puntos para no alterar la roca.",
    body: [
      "El proyecto parte de una decisión: no mover la ladera. La casa se apoya en pilotes y deja correr el agua y la vegetación por debajo.",
      "Cada nivel tiene una vista distinta y una relación propia con el exterior. La circulación se vuelve un recorrido por el paisaje.",
    ],
    cover: images.pilotesCover,
    gallery: [images.pilotesAcceso, images.galeriaInterior, images.sombraLineas],
  },
  {
    slug: "conjunto-patio",
    title: "Conjunto patio",
    emphasis: "patio",
    typology: "Vivienda colectiva",
    location: "Hermosillo, Sonora", // [DATO] ejemplo
    year: "2025", // [DATO] ejemplo
    area: "1,850 m²", // [DATO] ejemplo
    status: "En obra", // [DATO] ejemplo
    summary: "Vivienda alrededor de un vacío común donde la sombra es el material principal.",
    body: [
      "Los departamentos se organizan en torno a un patio que ventila, da sombra y reúne. Las circulaciones abiertas convierten cada recorrido en un encuentro.",
      "Los volúmenes escalonados reducen la escala hacia la calle y generan terrazas en cada nivel.",
    ],
    cover: images.patioCover,
    gallery: [images.patioBlanco, images.patioVolumen, images.pasilloSombra],
  },
  {
    slug: "pabellon-voladizo",
    title: "Pabellón voladizo",
    emphasis: "voladizo",
    typology: "Espacio cultural",
    location: "Bahía de Kino, Sonora", // [DATO] ejemplo
    year: "2022", // [DATO] ejemplo
    area: "140 m²", // [DATO] ejemplo
    status: "Construido", // [DATO] ejemplo
    summary: "Una losa que vuela para dar sombra a un espacio de encuentro abierto.",
    body: [
      "Una sola losa de concreto define el lugar. Debajo, un espacio sin muros que cambia con la hora del día.",
      "La estructura se resuelve con lo mínimo para que el cielo y la sombra sean protagonistas.",
    ],
    cover: images.pabellonCover,
    gallery: [images.pabellonEscalera, images.pabellonMuro, images.sombraArbol],
  },
  {
    slug: "casa-de-tierra",
    title: "Casa de tierra",
    emphasis: "tierra",
    typology: "Vivienda rural",
    location: "Ures, Sonora", // [DATO] ejemplo
    year: "2021", // [DATO] ejemplo
    area: "180 m²", // [DATO] ejemplo
    status: "Construida", // [DATO] ejemplo
    summary: "Muros gruesos de tierra que guardan el fresco y hablan el idioma del lugar.",
    body: [
      "La casa recupera técnicas de construcción con tierra y las lleva a una geometría contemporánea. Los muros de gran espesor mantienen una temperatura estable todo el día.",
      "El color viene del propio suelo del sitio. Los muros no se pintan: muestran la tierra tal cual.",
    ],
    cover: images.barroCover,
    gallery: [images.barroPuertas, images.muroCactus, images.interiorNicho],
  },
  {
    slug: "galeria-concreto",
    title: "Galería de concreto",
    emphasis: "concreto",
    typology: "Interiores y comercio",
    location: "Hermosillo, Sonora", // [DATO] ejemplo
    year: "2024", // [DATO] ejemplo
    area: "95 m²", // [DATO] ejemplo
    status: "Construida", // [DATO] ejemplo
    summary: "Un interior silencioso donde la luz cenital recorta cada objeto.",
    body: [
      "Concreto aparente, una sola entrada de luz y nada más. La galería funciona como una caja de resonancia para lo que se exhibe.",
      "Los detalles se esconden para que el espacio se lea como un solo gesto.",
    ],
    cover: images.galeriaInterior,
    gallery: [images.galeriaSenal, images.luzConcreto, images.pasilloSombra],
  },
];

/* ------------------------------ Sitio ------------------------------ */
export const site = {
  meta: {
    title: "Alero arquitectura | Estudio de arquitectura e interiores", // [DATO] ejemplo: nombre del estudio
    description:
      "Estudio de arquitectura y diseño de interiores. Casas, vivienda colectiva y espacios culturales pensados desde el lugar.",
    url: "https://alero.example", // [DATO] ejemplo
    locale: "es_MX",
  },

  brand: {
    /** Nombre corto del estudio para el logotipo de texto */
    name: "Alero", // [DATO] ejemplo: estudio inventado para la vista
    /** Segunda palabra del logotipo, en itálica serif */
    suffix: "arquitectura",
  },

  /** Colores de la marca. Se inyectan como variables CSS. */
  colors: {
    paper: "#EDEAE4", // fondo principal
    paperDeep: "#E2DED6", // fondo secundario
    ink: "#161513", // texto y fondos oscuros
    stone: "#66605A", // texto secundario (contraste AA en texto chico sobre paper y paperDeep)
    line: "rgba(22, 21, 19, 0.14)", // líneas finas
    accent: "#A9532F", // acento mínimo (terracota)
  },

  /**
   * Tipografías. kitUrl puede ser Adobe Fonts (Typekit) o Google Fonts.
   * display: titulares, text: cuerpo, serif: palabras en itálica.
   */
  fonts: {
    kitUrl: "https://use.typekit.net/yxy1zur.css",
    display: '"neue-haas-grotesk-display", "Inter", system-ui, sans-serif',
    text: '"neue-haas-grotesk-text", "Inter", system-ui, sans-serif',
    serif: '"bookmania", "Iowan Old Style", Georgia, serif',
  },

  nav: [
    { label: "Obra", href: "/#obra" },
    { label: "Estudio", href: "/#estudio" },
    { label: "Servicios", href: "/#proceso" },
    { label: "Contacto", href: "/#contacto" },
  ],

  hero: {
    /** Cada elemento es una línea. Envuelve una palabra en *asteriscos* para itálica serif. */
    title: ["Arquitectura que", "*escucha* al lugar"],
    lead: "Diseñamos casas y espacios que nacen del sitio, de su luz y de quienes los van a habitar.",
    location: "Hermosillo, Sonora, México", // [DATO] ejemplo
    scrollLabel: "Conoce el estudio",
    image: images.heroLadera,
  },

  manifesto: {
    label: "Estudio",
    statement:
      "Creemos que un buen edificio empieza mucho antes del primer trazo. Empieza caminando el terreno, midiendo el sol y escuchando cómo se quiere vivir. Lo demás es oficio: materiales honestos, pocas decisiones y cada una bien tomada.",
    columns: [
      "Trabajamos a escala doméstica y pública con el mismo cuidado. Cada proyecto se dibuja a mano antes de modelarse y se prueba en maqueta antes de construirse.",
      "Acompañamos al cliente desde la idea hasta la entrega de llaves, coordinando ingenierías, permisos y obra con un solo equipo.",
    ],
    image: images.muroCactus,
    facts: [
      { label: "Proyectos construidos", value: "40" }, // [DATO] ejemplo
      { label: "Años de experiencia", value: "12" }, // [DATO] ejemplo
      { label: "Sede", value: "Hermosillo" }, // [DATO] ejemplo
    ],
  },

  work: {
    label: "Obra seleccionada",
    title: "Proyectos donde el sitio *decide*",
    cta: "Ver proyecto",
  },

  marquee: ["Vivienda", "Interiores", "Espacio público", "Paisaje", "Hotelería"],

  services: {
    label: "Servicios",
    title: "Del terreno a la *llave*",
    items: [
      {
        title: "Arquitectura",
        text: "Proyecto arquitectónico completo para vivienda, hotelería y espacios culturales.",
      },
      {
        title: "Interiores",
        text: "Diseño de interiores, mobiliario a medida y selección de materiales.",
      },
      {
        title: "Paisajismo",
        text: "Integración del proyecto con el terreno, la vegetación local y el agua.",
      },
      {
        title: "Dirección de obra",
        text: "Supervisión en obra para que lo construido sea fiel a lo diseñado.",
      },
    ],
  },

  process: {
    label: "Proceso",
    steps: [
      { title: "Escuchar", text: "Visitamos el terreno y entendemos cómo quieres vivir o trabajar." },
      { title: "Dibujar", text: "Bocetos, maquetas y un concepto claro antes de cualquier render." },
      { title: "Definir", text: "Proyecto ejecutivo, ingenierías, presupuesto y permisos." },
      { title: "Construir", text: "Acompañamos la obra hasta el último detalle." },
    ],
  },

  /** Franja horizontal con un proyecto destacado (usa el slug de un proyecto) */
  featured: {
    label: "Caso destacado",
    slug: "casa-pilotes",
    intro: "Un recorrido por la casa que decidió no alterar la roca.",
  },

  studio: {
    label: "Equipo",
    title: "Un estudio *pequeño* por decisión",
    text: "Somos un equipo compacto de arquitectos e interioristas. Cada proyecto lo lleva de principio a fin la misma persona, con el estudio completo detrás.",
    image: images.maquetaBlanca,
    secondaryImage: images.maquetaNoche,
    team: [
      { name: "Andrés Robles", role: "Fundador, arquitectura" }, // [DATO] ejemplo: nombre inventado
      { name: "Lucía Ferrer", role: "Socia, interiorismo" }, // [DATO] ejemplo: nombre inventado
      { name: "Diego Cano", role: "Proyecto ejecutivo" }, // [DATO] ejemplo: nombre inventado
      { name: "Mariana Soto", role: "Dirección de obra" }, // [DATO] ejemplo: nombre inventado
    ],
  },

  /**
   * Solo publica menciones y premios reales, con su enlace. En la vista son ejemplos
   * ficticios ("de ejemplo") y van sin enlace: con href vacío la fila se muestra como texto.
   */
  press: {
    label: "Prensa y reconocimientos",
    items: [
      { outlet: "Revista de ejemplo", title: "Casa mirador, una casa que mira al horizonte", year: "2025", href: "" }, // [DATO] ejemplo
      { outlet: "Diario de ejemplo", title: "Cinco estudios que construyen con el clima", year: "2024", href: "" }, // [DATO] ejemplo
      { outlet: "Premio de ejemplo", title: "Mención en vivienda unifamiliar", year: "2024", href: "" }, // [DATO] ejemplo
      { outlet: "Bienal de ejemplo", title: "Selección, Casa de tierra", year: "2023", href: "" }, // [DATO] ejemplo
    ],
  },

  contact: {
    label: "Contacto",
    title: "Hablemos de tu *proyecto*",
    text: "Cuéntanos dónde está tu terreno y qué imaginas. Respondemos cada mensaje personalmente.",
    email: "hola@alero.example", // [DATO] ejemplo
    phone: "55 0000 0000", // [DATO] ejemplo
    whatsapp: "", // ej. "https://wa.me/52XXXXXXXXXX" (déjalo vacío para ocultarlo)
    address: ["Calle de ejemplo 100", "Colonia Centro, Hermosillo", "Sonora, México"], // [DATO] ejemplo
    hours: "Lunes a viernes, 9:00 a 18:00 h", // [DATO] ejemplo
    image: images.pasilloSombra,
  },

  /** Sin URL (href vacío) cada red se muestra como texto. */
  social: [
    { label: "Instagram", href: "" }, // [DATO] https://instagram.com/tu-cuenta
    { label: "LinkedIn", href: "" }, // [DATO] https://linkedin.com/company/tu-estudio
    { label: "Pinterest", href: "" }, // [DATO] https://pinterest.com/tu-cuenta
  ],

  footer: {
    year: "2026",
    // [DATO] ejemplo: en el sitio del estudio deja solo "Todos los derechos reservados."
    legal: "Estudio de ejemplo: nombres, proyectos y cifras son ficticios.",
    credit: "Diseño web por Somi City",
    creditHref: "https://somi.city",
    privacy: "Aviso de privacidad",
  },

  /**
   * Aviso de privacidad integral (LFPDPPP 2025, art. 15), en /aviso-de-privacidad.
   * Cada párrafo es un ejemplo ficticio: confirma razón social, domicilio, finalidades,
   * transferencias y correo con el estudio.
   */
  privacyPage: {
    title: "Aviso de privacidad",
    updated: "Última actualización: 4 de diciembre de 2026", // [DATO] ejemplo
    body: [
      "Alero arquitectura, estudio de ejemplo, con domicilio en Calle de ejemplo 100, colonia Centro, Hermosillo, Sonora, es responsable del tratamiento de tus datos personales.", // [DATO] ejemplo
      "Usamos tu nombre, tu correo, tu teléfono y lo que nos cuentes de tu proyecto para responderte, preparar una propuesta y darte seguimiento.", // [DATO] ejemplo
      "Para limitar el uso de tus datos, revocar tu consentimiento o ejercer tus derechos ARCO (acceso, rectificación, cancelación y oposición), escríbenos a privacidad@alero.example.", // [DATO] ejemplo
      "No compartimos tus datos con terceros sin tu consentimiento, salvo en los casos que permite la ley. Si este aviso cambia, publicamos la versión nueva en esta página con su fecha.", // [DATO] ejemplo
    ],
    back: "Volver al inicio",
  },

  /** Textos de la página de proyecto */
  projectPage: {
    back: "Toda la obra",
    meta: { location: "Ubicación", year: "Año", area: "Superficie", typology: "Tipología", status: "Estado" },
    next: "Siguiente proyecto",
  },

  projects,
};

export type Site = typeof site;
export const getProject = (slug: string) => site.projects.find((p) => p.slug === slug);
