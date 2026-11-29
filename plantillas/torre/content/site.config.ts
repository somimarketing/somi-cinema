/**
 * Configuración única del sitio "Torre corporativa".
 * Todo el contenido vive aquí: marca, textos, imágenes, columnas de ubicación,
 * etiquetas del mapa, niveles, colores y fuentes.
 *
 * Reglas de copy (es-MX):
 * - Reemplaza cada [DATO] con información confirmada por el desarrollador antes de publicar.
 * - Sin guiones largos.
 * - Titulares y párrafos en minúscula de oración. Las MAYÚSCULAS se generan con CSS
 *   solo en etiquetas pequeñas, botones y navegación; escribe esos textos normal.
 */

export type Photo = {
  src: string; // ruta en /public o URL de images.unsplash.com / images.pexels.com
  alt: string;
  width: number;
  height: number;
  credit?: string;
};

// En la vista estática de Somi el sitio vive bajo un subdirectorio; en tu sitio queda vacío.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const photo = (file: string, alt: string, width: number, height: number, credit?: string): Photo => ({
  src: `${base}/images/${file}`,
  alt,
  width,
  height,
  credit,
});

/* ───────────── Imágenes ───────────── */
const images = {
  torreImpulso: photo("torre-niebla.webp", "Torres de vidrio vistas desde abajo que se pierden en la niebla", 1600, 1066, "Santy"),
  torreCurva: photo("torre-bruma.webp", "Torre de vidrio envuelta en bruma", 900, 1600, "abduljelil Kmyan en Pexels · pexels.com/photo/16053183"),
  lobbyCurvo: photo("interior-curvo.webp", "Interior blanco con curvas y barandal de vidrio", 1066, 1600, "Laura Tancredi en Pexels · pexels.com/photo/7078413"),
  fachadaCielo: photo("torres-cielo-blanco.webp", "Torres de vidrio contra un cielo blanco", 1600, 1066, "Héctor Berganza en Pexels · pexels.com/photo/38020366"),
  conjuntoParque: photo("conjunto-oficinas.webp", "Conjunto de oficinas de vidrio alrededor de una plaza", 1200, 1600, "Earth Photart en Pexels · pexels.com/photo/37942120"),
  fachadaJardin: photo("esquina-vidrio.webp", "Esquina de fachada de vidrio que refleja las nubes", 1600, 1200, "Egor Komarov en Pexels · pexels.com/photo/16934535"),
  plazaAmplia: photo("plaza-silueta.webp", "Personas caminando por una plaza entre edificios de vidrio bajo un cielo blanco", 1600, 1066, "Naveen Annam en Pexels · pexels.com/photo/1578291"),
  plazaTorres: photo("plaza-curva.webp", "Personas en una plaza junto a un edificio de metal curvo", 1200, 1600, "Viridiana Rivera en Pexels · pexels.com/photo/33675160"),
  plazaAbierta: photo("torres-cielo-abierto.webp", "Fachadas de vidrio que enmarcan un cielo blanco", 1600, 1066, "Andrea De Santis en Pexels · pexels.com/photo/14677041"),
  reflejoVidrio: photo("torres-niebla.webp", "Torres que desaparecen en la niebla", 1040, 1600, "Pexels · pexels.com/photo/5140910"),
  plantaBaja: photo("planta-baja-columnas.webp", "Planta baja de vidrio con columnas blancas y pasarela", 1600, 888, "jim en Pexels · pexels.com/photo/40867961"),
  lobbyEstancia: photo("vestibulo-curvo.webp", "Vestíbulo de doble altura con muro curvo de vidrio", 1600, 1334, "Arto Suraj en Pexels · pexels.com/photo/36286293"),
  recepcion: photo("recepcion-curva.webp", "Recepción con mostrador curvo y zona de espera", 1600, 1066, "Mike van Schoonderwalt en Pexels · pexels.com/photo/5511103"),
  salaEspera: photo("planta-libre.webp", "Planta libre de oficinas, blanca y vacía", 1600, 1066, "Zakir Rushanly en Pexels · pexels.com/photo/10988763"),
};

const site = {
  /* ───────────── Marca ───────────── */
  brand: {
    name: "[DATO] Centro de negocios", // nombre comercial del desarrollo
    // Letras del logotipo gigante (hero y footer). Se reparten a lo ancho de la pantalla.
    // Usa 3 o 4 letras. Ejemplo: ["A", "L", "Z", "A"].
    wordmark: ["A", "L", "Z", "A"],
    classLabel: "Clase A", // etiqueta corta junto al logotipo
    description:
      "Centro de negocios clase A en [DATO]. Oficinas corporativas con vestíbulos de doble altura, fachadas de vidrio y una ubicación bien comunicada.",
    url: "https://[DATO].mx",
    locale: "es-MX",
  },

  /* ───────────── Diseño ───────────── */
  theme: {
    colors: {
      paper: "#FFFFFF", // fondo principal
      ink: "#0A0A0A", // texto y botones
      fog: "#F5F5F5", // paneles grises
      muted: "#7A7A7A", // texto secundario
      night: "#000000", // secciones oscuras y footer
      panel: "#161616", // tarjetas sobre negro
    },
    fonts: {
      // Kit de Adobe Fonts de Santy, solo para la vista de muestra de Somi: no está licenciado para tu dominio.
      // Pon la URL de tu propio kit, o deja "" para no cargar ninguno (ver README > Tipografía).
      // Si el kit no carga, el texto cae a Helvetica Neue (Mac) o Inter, incluida y libre.
      adobeKitCss: "https://use.typekit.net/yxy1zur.css",
      display: '"neue-haas-grotesk-display"',
      text: '"neue-haas-grotesk-text"',
    },
    // Hélice 3D: cantidad de láminas en escritorio y en móvil.
    helix: { slatsDesktop: 118, slatsMobile: 72 },
  },

  /* ───────────── Navegación ───────────── */
  nav: {
    menuLabel: "Menú",
    favoritesLabel: "Ver oficinas disponibles",
    cta: { label: "Elige una oficina", href: "#oficinas" },
    links: [
      { label: "Proyecto", href: "#proyecto" },
      { label: "Torres", href: "#torres" },
      { label: "Ubicación", href: "#ubicacion" },
      { label: "Espacios comunes", href: "#personas" },
      { label: "Niveles", href: "#niveles" },
      { label: "Contacto", href: "#oficinas" },
    ],
    contact: {
      phone: "+52 [DATO]",
      email: "ventas@[DATO].mx",
      address: "[DATO] Calle y número, colonia, ciudad, estado",
    },
  },

  /* ───────────── Aviso de cookies (opcional) ───────────── */
  cookies: {
    enabled: true,
    text: "Usamos cookies para mejorar tu visita.",
    linkLabel: "Más información",
    href: "#aviso-de-privacidad",
    accept: "Aceptar",
  },

  /* ───────────── 1. Portada ───────────── */
  hero: {
    title: ["La arquitectura", "de tu próximo éxito"],
    sideNote: ["[DATO] Clase A", "Centro de negocios", "premium"],
    scrollLabel: "Ir al proyecto",
  },

  /* ───────────── 2. Impulso (imagen completa + titular dividido) ───────────── */
  momentum: {
    image: images.torreImpulso,
    headline: ["El impulso", "para llegar más alto"],
    note: "[DATO] torres de oficinas corporativas en el corredor de negocios de [DATO], pensadas para empresas que crecen.",
  },

  /* ───────────── 3. Formato premium (texto + imágenes que suben) ───────────── */
  format: {
    id: "proyecto",
    lead: "Plantas eficientes e infraestructura premium, vidrio panorámico con vistas abiertas, vestíbulos de lujo. Un nuevo estándar en oficinas corporativas.",
    label: ["Oficinas desde [DATO] m²", "Entrega [DATO]"],
    images: [images.torreCurva, images.lobbyCurvo],
    headline: ["Un nuevo", "concepto", "de oficinas"],
  },

  /* ───────────── 4. Imagen completa ───────────── */
  interlude: { image: images.fachadaCielo },

  /* ───────────── 5. Tres torres (hélice al centro) ───────────── */
  towers: {
    id: "torres",
    intro: "Tres volúmenes de vidrio conectados por un basamento común. Cada torre tiene su propio carácter y todas comparten la misma calidad.",
    items: [
      { name: "Torre A", text: "[DATO] niveles de oficinas con plantas libres de [DATO] m² y vistas a [DATO]." },
      { name: "Torre B", text: "[DATO] niveles con terrazas en las plantas superiores y acceso directo desde la plaza." },
      { name: "Torre C", text: "[DATO] niveles con oficinas flexibles desde [DATO] m², ideales para corporativos regionales." },
    ],
  },

  /* ───────────── 6. Vidrio y metal (imagen + panel gris con escultura 3D) ───────────── */
  materials: {
    image: images.fachadaJardin,
    title: "Vidrio curvo y metal en perfecto equilibrio",
    label: "Fachada de doble piel [DATO]",
  },

  /* ───────────── 7. Ubicación (negro) ───────────── */
  location: {
    id: "ubicacion",
    headline: ["En el centro", "de todo"],
    image: images.conjuntoParque,
    text: "[DATO] Centro de negocios está pensado para convertirse en un símbolo de la ciudad: un desarrollo de gran escala en una de las zonas de negocios más importantes de [DATO].",
    label: "Ubicación [DATO]",
    // Columnas de distancia. "value" es el número grande, "unit" la unidad. Confirma cada tiempo y quita [DATO].
    columns: [
      { value: "1", unit: "min [DATO]", label: "Centro comercial" },
      { value: "3", unit: "min [DATO]", label: "Transporte público" },
      { value: "7", unit: "min [DATO]", label: "Centro de la ciudad" },
      { value: "11", unit: "min [DATO]", label: "Autopista" },
    ],
    map: {
      pinLabel: "ALZA", // texto dentro del marcador central (usa el logotipo)
      pinNote: "[DATO] Av. principal",
      // Etiquetas del mapa. x, y en porcentaje del mapa (0 a 100).
      labels: [
        { x: 38, y: 15, text: "[DATO] Parque" },
        { x: 57, y: 33, text: "[DATO] Estación" },
        { x: 24, y: 41, text: "[DATO] Plaza" },
        { x: 70, y: 58, text: "[DATO] Centro comercial" },
        { x: 31, y: 82, text: "[DATO] Periférico" },
        { x: 84, y: 80, text: "[DATO] Autopista" },
      ],
      note: "Mapa ilustrativo, no a escala",
    },
  },

  /* ───────────── 8. Personas (plaza + galería) ───────────── */
  people: {
    id: "personas",
    image: images.plazaAmplia,
    headline: ["Diseñado pensando", "en las personas"],
    text: "El proyecto se abre a la ciudad. Las torres no están aisladas: un basamento común las une y forma patios abiertos y acogedores.",
    gallery: [images.plazaTorres, images.plazaAbierta, images.reflejoVidrio],
    note: "[DATO] m² de plaza, jardines y terrazas",
  },

  /* ───────────── 9. Estatus (planta baja) ───────────── */
  status: {
    image: images.plantaBaja,
    headline: ["Estatus", "desde la entrada"],
    text: "Vestíbulos de [DATO] m de altura, recepción con control de acceso y [DATO] elevadores de alta velocidad por torre.",
  },

  /* ───────────── 10. Niveles (número grande que cambia) ───────────── */
  floors: {
    id: "niveles",
    label: "Nivel",
    cta: { label: "Ver oficinas disponibles", href: "#oficinas" },
    items: [
      {
        number: "1",
        image: images.lobbyEstancia,
        text: "Vestíbulo principal de doble altura, zona de estar para visitas y acceso controlado a los núcleos de elevadores. [DATO]",
      },
      {
        number: "2",
        image: images.recepcion,
        text: "Recepción corporativa y salas de juntas compartidas para todas las empresas del edificio, con reservación en línea. [DATO]",
      },
      {
        number: "3",
        image: images.salaEspera,
        text: "Plantas tipo desde [DATO] m², con altura libre de [DATO] m y piso técnico listo para tu proyecto.",
      },
    ],
  },

  /* ───────────── 11. Elige una oficina + footer ───────────── */
  offices: {
    id: "oficinas",
    headline: ["Elige", "una oficina"],
    filters: [
      { label: "[DATO] oficinas disponibles", href: "#oficinas", primary: true },
      { label: "Buscar por superficie y nivel", href: "#oficinas", primary: false },
    ],
  },

  footer: {
    between: ["© 2026 [DATO]", "Precios desde [DATO] MXN/m²", "Ventas +52 [DATO]"], // textos entre letras (uno por hueco)
    links: [
      { label: "Aviso de privacidad", href: "#aviso-de-privacidad" },
      { label: "Instagram", href: "https://instagram.com/[DATO]" },
      { label: "LinkedIn", href: "https://linkedin.com/company/[DATO]" },
      { label: "ventas@[DATO].mx", href: "mailto:ventas@[DATO].mx" },
    ],
    legal: "Imágenes ilustrativas. Superficies, precios y fechas sujetos a cambio sin previo aviso.",
    credit: { label: "Diseño web por Somi City", href: "https://somi.city" },
  },
};

export type Site = typeof site;
export default site;
