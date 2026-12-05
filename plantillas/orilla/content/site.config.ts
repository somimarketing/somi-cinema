/**
 * Somi Extended Library · plantilla de bienes raíces frente al mar (Somi XL · Sitios)
 * ---------------------------------------------------------------
 * TODO el contenido del sitio vive en este archivo: textos, imágenes, colores,
 * tipografías, enlaces y propiedades. Edita aquí y el sitio se actualiza.
 *
 * Reglas de copy: es-MX, sin guiones largos, mayúsculas solo en etiquetas pequeñas (por CSS).
 * Todo lo marcado [DATO] es información real del cliente que falta confirmar:
 * precios, metros, recámaras, nombres, teléfonos, direcciones. Nunca lo inventes.
 * La vista de muestra va con la marca Somi Extended Library (el ícono XL de Somi): cámbiala por la del cliente
 * en brand y en public/brand/.
 *
 * En la vista de muestra cada [DATO] lleva un valor de ejemplo, marcado con el
 * comentario "// [DATO] ejemplo". Todo es ficticio: cámbialo por los datos del cliente.
 */

export type Photo = { src: string; alt: string; width: number; height: number; credit: string };

// En la vista estática de Somi el sitio vive bajo un subdirectorio; en tu sitio queda vacío.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const photo = (file: string, alt: string, width: number, height: number, credit: string): Photo => ({
  src: `${base}/images/${file}`,
  alt,
  width,
  height,
  credit,
});

/* ───────────── Banco de imágenes (Pexels, licencia libre) ───────────── */
export const img = {
  desiertoMar: photo("acantilados-playa-atardecer.webp", "Playa entre dos acantilados de roca al atardecer, con rayos de sol sobre el mar", 1600, 1074, "Foto proporcionada por Santy (Somi), 29 nov 2026"),
  villaAlberca: photo("villa-alberca-infinita.webp", "Casa blanca de una planta con alberca infinita frente a la costa", 1600, 1068, "Pexels · pexels.com/photo/12715491"),
  terrazaAlberca: photo("terraza-alberca.webp", "Terraza techada con comedor junto a una alberca que mira al mar", 1600, 1068, "Pexels · pexels.com/photo/12715498"),
  villaMuros: photo("villa-desierto-muros.webp", "Muros de color arena con una ventana alta y plantas del desierto", 1280, 1600, "Pexels · pexels.com/photo/35141528"),
  casaArenisca: photo("casa-arenisca.webp", "Construcción de muros curvos color arenisca entre plantas silvestres", 1200, 1600, "Pexels · pexels.com/photo/13652487"),
  villaMarMontana: photo("villa-mar-montana.webp", "Casa moderna junto al mar con un cerro al fondo", 1066, 1600, "Ira en Pexels · pexels.com/photo/38574067"),
  casaBlancaDesierto: photo("casa-blanca-desierto.webp", "Casa blanca de muros bajos en un paisaje árido", 1600, 1072, "Cátia Matos en Pexels · pexels.com/photo/980755"),
  casaAdobe: photo("casa-adobe-puerta.webp", "Casa de adobe blanca con puerta verde y plantas del desierto", 1066, 1600, "Pexels · pexels.com/photo/31748148"),
  casaAcantilado: photo("casa-acantilado.webp", "Pequeña casa blanca sobre un acantilado frente al mar", 1142, 1600, "Pexels · pexels.com/photo/14452725"),
  interiorArcos: photo("interior-arcos-mar.webp", "Sala con arcos abiertos que miran a un mar en calma", 1066, 1600, "Benni Fish en Pexels · pexels.com/photo/40192986"),
  interiorVacio: photo("interior-villa-vacia.webp", "Interior amplio y vacío con ventanales de piso a techo", 1600, 1068, "Max Vakhtbovych en Pexels · pexels.com/photo/7031622"),
  salaVentanal: photo("sala-ventanal-mar.webp", "Sala en penumbra con un ventanal que enmarca el mar", 1200, 1600, "Pexels · pexels.com/photo/14746032"),
  recamaraTerraza: photo("recamara-terraza.webp", "Recámara clara con salida a una terraza", 1600, 1066, "Pexels · pexels.com/photo/19799232"),
  banoPiedra: photo("bano-tina-piedra.webp", "Baño de piedra oscura con tina exenta y luz natural", 1200, 1600, "Pexels · pexels.com/photo/19672635"),
  cocinaMarmol: photo("cocina-marmol.webp", "Cocina minimalista con isla de mármol", 1600, 898, "Pexels · pexels.com/photo/15220867"),
  camaLino: photo("cama-lino.webp", "Cama tendida con sábanas de lino en tonos crudos", 1132, 1600, "Pexels · pexels.com/photo/8325261"),
  playaCardon: photo("playa-cardon.webp", "Playa de arena clara con cactus y agua color turquesa", 1600, 900, "Pexels · pexels.com/photo/30296740"),
  vestidoPlaya: photo("vestido-orilla.webp", "Pies descalzos y un vestido claro caminando junto al agua", 1066, 1600, "Pexels · pexels.com/photo/26903022"),
  caminataLino: photo("caminata-lino.webp", "Persona con pantalón de lino caminando por la playa con un sombrero en la mano", 1600, 1066, "Pexels · pexels.com/photo/8759815"),
  costaAerea: photo("costa-baja-aerea.webp", "Vista aérea de una costa desértica con agua turquesa", 1600, 1200, "Liliana Dawson en Pexels · pexels.com/photo/12334210"),
  marina: photo("marina-san-carlos.webp", "Marina con yates y palmeras al atardecer", 1600, 1066, "Jules Clark en Pexels · pexels.com/photo/32085834"),
  acantilados: photo("acantilados-costa.webp", "Acantilados de roca que caen al mar visto desde el aire", 1600, 1198, "Josh Withers en Pexels · pexels.com/photo/15975075"),
  costaRocosa: photo("costa-rocosa-san-carlos.webp", "Vista aérea de una costa rocosa con agua transparente", 1200, 1600, "Lu Pareyón en Pexels · pexels.com/photo/12136952"),
  bahiaAtardecer: photo("bahia-atardecer.webp", "Bahía en calma al atardecer con montañas al fondo", 1600, 1066, "Pexels · pexels.com/photo/22643843"),
  // Retirada el 4 dic 2026: el archivo está en retirada/ (fuera de public/, la vista ya no la sirve). Ver waterline.
  amigosAlberca: photo("amigos-alberca.webp", "Amigos platicando al sol junto a la alberca de una casa blanca", 2000, 1125, "Foto proporcionada por Santy (Somi), 1 dic 2026; licencia por confirmar"),
  asesor: photo("asesor-retrato.webp", "Retrato del asesor inmobiliario", 1066, 1600, "Pexels · pexels.com/photo/30004313"),
};

/* ───────────── Propiedades ───────────── */
export type PropertyType = "casa" | "departamento" | "terreno";
export type Operation = "venta" | "renta";

export type Property = {
  id: string;
  title: string; // descripción corta, no un nombre inventado
  type: PropertyType;
  operation: Operation;
  zone: string;
  price: string;
  bedrooms: string; // vacío en terrenos
  bathrooms: string;
  area: string; // m² de construcción o de terreno
  summary: string;
  features: string[];
  cover: Photo;
  hover: Photo; // segunda imagen al pasar el cursor
  gallery: Photo[];
};

/** Propiedades de ejemplo. Sustituye títulos, fotos y datos por los del cliente. */
const properties: Property[] = [
  {
    id: "casa-alberca-infinita",
    title: "Casa de una planta con alberca infinita",
    type: "casa",
    operation: "venta",
    zone: "Frente a la bahía", // [DATO] ejemplo
    price: "$12,800,000 MXN", // [DATO] ejemplo
    bedrooms: "4", // [DATO] ejemplo
    bathrooms: "4.5", // [DATO] ejemplo
    area: "380", // [DATO] ejemplo
    summary: "Una sola planta abierta hacia el agua: portal corrido, terraza de piedra y una alberca que se pierde en el horizonte.",
    features: ["Vista al mar desde todas las recámaras", "Alberca infinita", "Terraza techada", "Estacionamiento para 3 autos"], // [DATO] ejemplo
    cover: img.villaAlberca,
    hover: img.terrazaAlberca,
    gallery: [img.villaAlberca, img.terrazaAlberca, img.recamaraTerraza, img.cocinaMarmol],
  },
  {
    id: "casa-muros-arena",
    title: "Casa de muros color arena",
    type: "casa",
    operation: "venta",
    zone: "Ladera del cerro", // [DATO] ejemplo
    price: "$8,950,000 MXN", // [DATO] ejemplo
    bedrooms: "3", // [DATO] ejemplo
    bathrooms: "3", // [DATO] ejemplo
    area: "260", // [DATO] ejemplo
    summary: "Volúmenes macizos que guardan la sombra, patios interiores y un jardín de plantas que casi no piden agua.",
    features: ["Patio interior", "Jardín desértico", "Muros de alta masa térmica", "Cuarto de servicio con baño"], // [DATO] ejemplo
    cover: img.villaMuros,
    hover: img.salaVentanal,
    gallery: [img.villaMuros, img.salaVentanal, img.banoPiedra, img.camaLino],
  },
  {
    id: "departamento-arcos",
    title: "Departamento con arcos al mar",
    type: "departamento",
    operation: "renta",
    zone: "Cerca de la marina", // [DATO] ejemplo
    price: "$38,000 MXN al mes", // [DATO] ejemplo
    bedrooms: "2", // [DATO] ejemplo
    bathrooms: "2", // [DATO] ejemplo
    area: "140", // [DATO] ejemplo
    summary: "Sala de techos altos con arcos abiertos al agua. Para temporadas largas o para quedarse.",
    features: ["Terraza al mar", "Amueblado y equipado", "Alberca y gimnasio en el edificio", "Mascotas pequeñas con previo acuerdo"], // [DATO] ejemplo
    cover: img.interiorArcos,
    hover: img.recamaraTerraza,
    gallery: [img.interiorArcos, img.recamaraTerraza, img.cocinaMarmol],
  },
  {
    id: "casa-acantilado",
    title: "Casa sobre el acantilado",
    type: "casa",
    operation: "venta",
    zone: "Punta rocosa", // [DATO] ejemplo
    price: "$6,400,000 MXN", // [DATO] ejemplo
    bedrooms: "2", // [DATO] ejemplo
    bathrooms: "2", // [DATO] ejemplo
    area: "150", // [DATO] ejemplo
    summary: "Una casa pequeña en el borde de la roca, con el mar abajo y nada enfrente.",
    features: ["Escalera privada a la caleta", "Terraza mirador", "Vista abierta al mar"], // [DATO] ejemplo
    cover: img.casaAcantilado,
    hover: img.salaVentanal,
    gallery: [img.casaAcantilado, img.salaVentanal, img.camaLino],
  },
  {
    id: "terreno-frente-al-mar",
    title: "Terreno frente al mar",
    type: "terreno",
    operation: "venta",
    zone: "Playa norte", // [DATO] ejemplo
    price: "$4,200,000 MXN", // [DATO] ejemplo
    bedrooms: "",
    bathrooms: "",
    area: "1,200", // [DATO] ejemplo
    summary: "Un frente de costa para construir desde cero, con la línea del agua como único vecino.",
    features: ["Frente de playa: 24 m", "Uso de suelo habitacional", "Luz y agua en la calle"], // [DATO] ejemplo
    cover: img.costaRocosa,
    hover: img.acantilados,
    gallery: [img.costaRocosa, img.acantilados, img.costaAerea],
  },
  {
    id: "casa-adobe",
    title: "Casa de adobe en el desierto",
    type: "casa",
    operation: "renta",
    zone: "Entre el desierto y la playa", // [DATO] ejemplo
    price: "$22,000 MXN al mes", // [DATO] ejemplo
    bedrooms: "2", // [DATO] ejemplo
    bathrooms: "1", // [DATO] ejemplo
    area: "120", // [DATO] ejemplo
    summary: "Muros blancos de adobe, puerta de madera y un jardín de cactus a unos minutos de la playa.",
    features: ["A 5 minutos de la playa en auto", "Jardín de cactus", "Renta mínima de 6 meses"], // [DATO] ejemplo
    cover: img.casaAdobe,
    hover: img.camaLino,
    gallery: [img.casaAdobe, img.camaLino, img.banoPiedra],
  },
  {
    id: "terreno-ladera",
    title: "Terreno en la ladera con vista",
    type: "terreno",
    operation: "venta",
    zone: "Lomas de la bahía", // [DATO] ejemplo
    price: "$2,750,000 MXN", // [DATO] ejemplo
    bedrooms: "",
    bathrooms: "",
    area: "850", // [DATO] ejemplo
    summary: "Un lote en pendiente, entre cactus y roca, que mira la bahía de frente.",
    features: ["Pendiente moderada", "Vista a la bahía", "Luz en la calle"], // [DATO] ejemplo
    cover: img.playaCardon,
    hover: img.bahiaAtardecer,
    gallery: [img.playaCardon, img.bahiaAtardecer, img.costaAerea],
  },
];

/* ───────────── Sitio ───────────── */
const site = {
  brand: {
    name: "Somi Extended Library", // marca de la vista de muestra: pon aquí la del cliente
    // Logotipo en dos versiones: blanca sobre fondo oscuro (onDark) y oscura sobre fondo claro (onLight). Nunca lo recolorees.
    // El ícono va por debajo de 48 px de alto; la marca completa, de 48 px para arriba.
    logo: {
      icon: { onDark: `${base}/brand/xl-icono-blanco.svg`, onLight: `${base}/brand/xl-icono-midnight.svg` },
      main: { onDark: `${base}/brand/xl-main-blanco.svg`, onLight: `${base}/brand/xl-main-midnight.svg` },
      ratio: 205 / 110, // ancho entre alto de los archivos
    },
    descriptor: "Residencias frente al mar",
    description:
      "Casas, departamentos y terrenos frente al mar, donde el desierto toca el agua. Recorre las propiedades y escríbenos por WhatsApp.",
    url: "https://somi-xl.example", // [DATO] ejemplo: dirección final del sitio
    locale: "es-MX",
  },

  theme: {
    // Paleta sacada del video de la portada: arenisca dorada, crema al sol, agua verde azulada,
    // cielo gris azul al atardecer y la bruma con rayos de luz.
    colors: {
      salt: "#F4EAD8", // fondo principal, crema al sol
      dune: "#E9D6B4", // paneles, arena tibia
      sandstone: "#B98443", // arenisca dorada de los acantilados (filetes, números, puntos)
      ink: "#221E17", // texto principal, sombra de la roca
      muted: "#665741", // texto secundario, roca en penumbra
      line: "#DCC8A5", // filetes
      sky: "#A7B3AF", // cielo gris azul del atardecer
      haze: "#EFD9B0", // bruma dorada
      sea: "#1E4A45", // secciones oscuras, agua verde azulada
      seaDeep: "#12302D", // pie y fondos profundos
      foam: "#F5EBD7", // texto sobre oscuro, crema
      accent: "#2C6961", // acento: el agua de la caleta (filtros activos, enlaces)
      sun: "#E3A04A", // el sol y los rayos
    },
    fonts: {
      // Kit de Adobe Fonts mwl5cya: Helvetica Neue LT Pro y P22 Cezanne Pro. Es de Somi y no viene con la venta:
      // usa el tuyo. Respaldo: Inter vía next/font.
      adobeKitCss: ["https://use.typekit.net/mwl5cya.css"],
      // Titulares en Helvetica Neue ligera; las palabras en <em> cambian a P22 Cezanne, letra manuscrita.
      display: '"helvetica-neue-lt-pro"',
      accent: '"p22-cezanne-pro"',
      text: '"helvetica-neue-lt-pro"',
      label: '"helvetica-neue-lt-pro"',
    },
  },

  /** Ubicación para el widget de amanecer y atardecer (se calcula, no se inventa). */
  geo: {
    region: "mar de Cortés", // [DATO] confirma la región del cliente
    timeZone: "America/Hermosillo",
    lat: 27.96,
    lng: -111.05,
  },

  contact: {
    whatsapp: "", // [DATO] ejemplo: número con lada, solo dígitos. Vacío, los botones abren WhatsApp para elegir contacto
    whatsappGreeting: "Hola, vi su sitio y me interesa una propiedad.",
    phone: "55 0000 0000", // [DATO] ejemplo
    email: "hola@somi-xl.example", // [DATO] ejemplo
    address: "Calle de ejemplo 100, ciudad de ejemplo, Sonora", // [DATO] ejemplo
    instagram: "@somi.xl.ejemplo", // [DATO] ejemplo
    hours: "Lunes a sábado, de 9:00 a 18:00", // [DATO] ejemplo
  },

  nav: {
    links: [
      { label: "Propiedades", href: "#propiedades" },
      { label: "Desarrollo", href: "#desarrollo" },
      { label: "El lugar", href: "#lugar" },
      { label: "Contacto", href: "#contacto" },
    ],
    cta: "Escríbenos",
  },

  hero: {
    image: img.desiertoMar,
    // Video de la portada: 5 s en bucle, sin sonido. El primer cuadro es la foto de arriba, que sirve de póster
    // y es lo único que se ve con "reducir movimiento". Lo dio Santy (Somi), generado con IA (Seedance).
    video: { src: `${base}/video/orilla-portada.mp4`, mobileSrc: `${base}/video/orilla-portada-movil.mp4` },
    titleTop: "Donde el desierto",
    titleBottom: "toca el mar",
    label: "Casas, departamentos y terrenos en el mar de Cortés",
    scrollHint: "Desliza",
    searchLabel: "Ver propiedades",
  },

  manifesto: {
    label: "La casa",
    // Las palabras entre {llaves} llevan una imagen pequeña al lado.
    text: "Una casa frente al mar se elige por la luz de la tarde {luz}, por el silencio del desierto {muros} y por cómo el agua cambia de color cada hora {agua}. Te acompañamos a encontrar la tuya, sin prisa y con toda la información sobre la mesa.",
    inline: { luz: img.desiertoMar, muros: img.casaArenisca, agua: img.costaRocosa },
  },

  listings: {
    label: "Propiedades",
    title: "Casas, departamentos y terrenos",
    intro: "Una selección corta y revisada. Filtra por tipo u operación y abre cada ficha para ver más.",
    filters: {
      type: [
        { value: "todas", label: "Todas" },
        { value: "casa", label: "Casas" },
        { value: "departamento", label: "Departamentos" },
        { value: "terreno", label: "Terrenos" },
      ],
      operation: [
        { value: "todas", label: "Venta y renta" },
        { value: "venta", label: "Venta" },
        { value: "renta", label: "Renta" },
      ],
    },
    labels: {
      bedrooms: "Recámaras",
      bathrooms: "Baños",
      area: "m²",
      price: "Precio",
      zone: "Zona",
      venta: "Venta",
      renta: "Renta",
      view: "Ver ficha",
      empty: "No hay propiedades con esos filtros por ahora.",
      ask: "Preguntar por WhatsApp",
      close: "Cerrar",
      results: "propiedades",
    },
    items: properties,
  },

  waterline: {
    // Foto que aparece detrás de la portada al bajar (y la imagen para redes). Hasta el 4 dic 2026 era img.amigosAlberca,
    // la foto de la alberca que dio Santy (fuente y licencia por confirmar). Para volver a ella: regresa
    // retirada/amigos-alberca.webp a public/images/ y cambia esta línea a img.amigosAlberca (ver README, "Imágenes").
    image: img.villaAlberca,
    caption: "La línea del agua",
    text: "El borde de la alberca, el borde del mar, el borde del cerro. Aquí todo se ordena con el horizonte.",
  },

  development: {
    label: "Desarrollo destacado",
    name: "Residencias Duna", // [DATO] ejemplo: nombre del desarrollo
    title: "Casas de muros macizos entre el cerro y la bahía",
    text: "Un conjunto de residencias pensado para el clima del desierto: muros gruesos que guardan la sombra, patios que mueven el aire y terrazas orientadas hacia el atardecer.",
    facts: [
      { label: "Residencias", value: "12" }, // [DATO] ejemplo
      { label: "Desde", value: "180 m²" }, // [DATO] ejemplo
      { label: "Entrega", value: "Diciembre de 2027" }, // [DATO] ejemplo
      { label: "Precio desde", value: "$7,900,000 MXN" }, // [DATO] ejemplo
    ],
    cta: "Pedir el brochure por WhatsApp",
    ctaMessage: "Hola, me interesa recibir el brochure del desarrollo destacado.",
    images: [
      { photo: img.villaMuros, caption: "Fachadas color arena" },
      { photo: img.casaArenisca, caption: "Muros curvos y jardín silvestre" },
      { photo: img.terrazaAlberca, caption: "Terrazas hacia el agua" },
      { photo: img.banoPiedra, caption: "Interiores de piedra y sombra" },
    ],
  },

  life: {
    label: "La vida aquí",
    title: "Un día frente al mar",
    intro: "De la primera luz a la última. Así se vive una casa junto al agua.",
    moments: [
      { photo: img.vestidoPlaya, time: "06:40", text: "Caminar por la playa antes de que salga el sol." },
      { photo: img.costaAerea, time: "09:15", text: "El agua toma su color más claro." },
      { photo: img.camaLino, time: "13:30", text: "La siesta a la sombra de muros gruesos." },
      { photo: img.marina, time: "17:20", text: "Volver a la marina con la luz de la tarde." },
      { photo: img.caminataLino, time: "18:05", text: "La última caminata, con el sombrero en la mano." },
      { photo: img.bahiaAtardecer, time: "19:00", text: "La bahía se queda quieta." },
    ],
    note: "Horas ilustrativas.",
  },

  place: {
    label: "El lugar",
    title: "Entre el cerro, la bahía y el desierto",
    text: "Mar en calma casi todo el año, desierto a unos pasos y atardeceres sobre el agua. Esto es lo que tienes cerca.",
    image: img.costaAerea,
    imageAlt: img.acantilados,
    distances: [
      { label: "Aeropuerto", value: "25 min" }, // [DATO] ejemplo
      { label: "Marina", value: "5 min" }, // [DATO] ejemplo
      { label: "Hospital", value: "20 min" }, // [DATO] ejemplo
      { label: "Escuelas", value: "10 min" }, // [DATO] ejemplo
      { label: "Supermercado", value: "8 min" }, // [DATO] ejemplo
      { label: "Centro", value: "15 min" }, // [DATO] ejemplo
    ],
    sun: { title: "Hoy en la bahía", sunrise: "Amanece", sunset: "Atardece", localTime: "Hora local" },
  },

  process: {
    label: "Cómo comprar",
    title: "Del primer mensaje a las llaves",
    steps: [
      { title: "Cuéntanos qué buscas", text: "Por WhatsApp o en una llamada. Presupuesto, tiempos y cómo quieres vivir." },
      { title: "Recorre las opciones", text: "Visitas en persona o por videollamada, con planos y documentos a la mano." },
      { title: "Haz tu oferta", text: "Revisamos contigo cada documento antes de firmar." },
      { title: "Escritura y entrega", text: "Te acompañamos con el notario hasta recibir las llaves." },
    ],
  },

  agent: {
    label: "Contacto",
    title: "Habla directo con quien conoce cada casa",
    name: "Daniel Ferrer", // [DATO] ejemplo
    role: "Asesor inmobiliario",
    photo: img.asesor,
    // El retrato es de Pexels y el nombre es de ejemplo: la nota evita que parezca una persona real del equipo.
    photoNote: "Imagen de referencia. Nombre de ejemplo.", // [DATO] ejemplo: quítala cuando pongas la foto y el nombre reales
    text: "Escríbeme por WhatsApp y te respondo con fotos, planos y disponibilidad. Si prefieres, armamos una visita.",
    form: {
      name: "Tu nombre",
      interest: "Qué buscas",
      interestOptions: ["Casa", "Departamento", "Terreno", "Desarrollo destacado", "Aún no sé"],
      operation: "Para",
      operationOptions: ["Comprar", "Rentar"],
      message: "Algo más (opcional)",
      submit: "Enviar por WhatsApp",
      note: "Se abre WhatsApp con tu mensaje listo. No guardamos tus datos en este sitio.",
    },
  },

  footer: {
    // El pie cierra con la misma caleta de la portada.
    image: img.desiertoMar,
    line: "Te esperamos frente al mar.",
    legal: "Aviso de privacidad",
    // Página del aviso (su texto está en privacyPage, al final de este archivo). En la vista lleva la barra final.
    legalHref: `${base}/aviso-de-privacidad${base ? "/" : ""}`,
    // La portada, su video y la foto del pie son de Somi; las demás fotos, de Pexels.
    credit: "Fotos: Pexels y Somi",
    madeWith: "Hecho con Somi XL",
  },

  floatingWhatsapp: "WhatsApp",

  /* ───────────── Aviso de privacidad (página /aviso-de-privacidad) ───────────── */
  // Aviso integral (LFPDPPP 2025, art. 15). Cada párrafo es un ejemplo ficticio: confirma con el cliente su nombre o razón
  // social, domicilio, finalidades, transferencias y el medio para ejercer derechos. Si agregas herramientas de medición
  // o de publicidad, descríbelas aquí y permite rechazarlas.
  privacyPage: {
    title: "Aviso de privacidad",
    updated: "Última actualización: 4 de diciembre de 2026", // [DATO] ejemplo
    body: [
      "Inmobiliaria de ejemplo, con domicilio en Calle de ejemplo 100, ciudad de ejemplo, Sonora, es responsable del tratamiento de tus datos personales.", // [DATO] ejemplo
      "Usamos tu nombre, tu teléfono, tu correo y lo que nos escribas por WhatsApp para responder tus preguntas sobre propiedades, agendar visitas y darte seguimiento. No pedimos datos sensibles.", // [DATO] ejemplo
      "Si nos lo autorizas, también los usamos para avisarte de propiedades nuevas. Puedes negarte en cualquier momento y eso no cambia la atención que recibes.", // [DATO] ejemplo
      "Este sitio no guarda los datos del formulario: el mensaje se arma en tu navegador y se abre en WhatsApp. No usa cookies de medición ni de publicidad.",
      "Solo compartimos tus datos con el notario o la contraparte de una operación cuando tú lo pides para avanzar con ella, o en los casos que permite la ley.", // [DATO] ejemplo
      "Para limitar el uso de tus datos, revocar tu consentimiento o ejercer tus derechos ARCO (acceso, rectificación, cancelación y oposición), escríbenos a privacidad@somi-xl.example.", // [DATO] ejemplo
      "Si este aviso cambia, publicamos la versión nueva en esta página con su fecha.",
    ],
    back: "Volver al inicio",
  },
};

export default site;
export type Site = typeof site;
