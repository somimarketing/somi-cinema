/**
 * Configuración única del sitio "Torre corporativa".
 * Todo el contenido vive aquí: marca, textos, imágenes, columnas de ubicación,
 * etiquetas del mapa, niveles, colores y fuentes.
 *
 * Reglas de copy (es-MX):
 * - Reemplaza cada [DATO] con información confirmada por el desarrollador antes de publicar.
 * - En la vista de muestra cada [DATO] lleva un valor de ejemplo ficticio, marcado "// [DATO] ejemplo".
 *   Busca "[DATO] ejemplo" y cambia cada valor por el dato real del cliente.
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
    name: "ALZA Centro de negocios", // [DATO] ejemplo: nombre comercial del desarrollo (marca inventada)
    // Letras del logotipo gigante (hero y footer). Se reparten a lo ancho de la pantalla.
    // Usa 3 o 4 letras. Ejemplo: ["A", "L", "Z", "A"].
    wordmark: ["A", "L", "Z", "A"],
    classLabel: "Clase A", // etiqueta corta junto al logotipo
    description:
      "Centro de negocios clase A en el corredor de negocios de la ciudad. Oficinas corporativas con vestíbulos de doble altura, fachadas de vidrio y una ubicación bien comunicada.", // [DATO] ejemplo: ciudad
    url: "https://alza.example", // [DATO] ejemplo
    locale: "es-MX",
  },

  /* ───────────── Diseño ───────────── */
  theme: {
    colors: {
      paper: "#FFFFFF", // fondo principal
      ink: "#0A0A0A", // texto y botones
      fog: "#F5F5F5", // paneles grises
      muted: "#6F6F6F", // texto secundario (contraste AA en texto chico sobre blanco y sobre fog)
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
      phone: "+52 55 0000 0000", // [DATO] ejemplo
      email: "ventas@alza.example", // [DATO] ejemplo
      address: "Avenida de ejemplo 100, colonia Centro, ciudad de ejemplo", // [DATO] ejemplo
    },
  },

  /* ───────────── Aviso de cookies (opcional) ───────────── */
  cookies: {
    enabled: true,
    // El sitio no pone cookies; solo guarda en el navegador que cerraste este aviso.
    // Si agregas medición o publicidad, cambia el texto y permite rechazarlas.
    text: "Este sitio no usa cookies de medición ni de publicidad.",
    linkLabel: "Más información",
    href: `${base}/aviso-de-privacidad`,
    accept: "Entendido",
  },

  /* ───────────── 1. Portada ───────────── */
  hero: {
    title: ["La arquitectura", "de tu próximo éxito"],
    sideNote: ["Oficinas clase A", "Centro de negocios", "premium"], // [DATO] ejemplo
    scrollLabel: "Ir al proyecto",
  },

  /* ───────────── 2. Impulso (imagen completa + titular dividido) ───────────── */
  momentum: {
    image: images.torreImpulso,
    headline: ["El impulso", "para llegar más alto"],
    note: "Tres torres de oficinas corporativas en el corredor de negocios de la ciudad, pensadas para empresas que crecen.", // [DATO] ejemplo
  },

  /* ───────────── 3. Formato premium (texto + imágenes que suben) ───────────── */
  format: {
    id: "proyecto",
    lead: "Plantas eficientes e infraestructura premium, vidrio panorámico con vistas abiertas, vestíbulos de lujo. Un nuevo estándar en oficinas corporativas.",
    label: ["Oficinas desde 120 m²", "Entrega en 2028"], // [DATO] ejemplo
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
      { name: "Torre A", text: "24 niveles de oficinas con plantas libres de 1,200 m² y vistas a la sierra." }, // [DATO] ejemplo
      { name: "Torre B", text: "18 niveles con terrazas en las plantas superiores y acceso directo desde la plaza." }, // [DATO] ejemplo
      { name: "Torre C", text: "12 niveles con oficinas flexibles desde 120 m², ideales para corporativos regionales." }, // [DATO] ejemplo
    ],
  },

  /* ───────────── 6. Vidrio y metal (imagen + panel gris con escultura 3D) ───────────── */
  materials: {
    image: images.fachadaJardin,
    title: "Vidrio curvo y metal en perfecto equilibrio",
    label: "Fachada de doble piel de vidrio", // [DATO] ejemplo
  },

  /* ───────────── 7. Ubicación (negro) ───────────── */
  location: {
    id: "ubicacion",
    headline: ["En el centro", "de todo"],
    image: images.conjuntoParque,
    text: "ALZA Centro de negocios está pensado para convertirse en un símbolo de la ciudad: un desarrollo de gran escala en una de sus zonas de negocios más importantes.", // [DATO] ejemplo
    label: "Avenida de ejemplo 100", // [DATO] ejemplo: ubicación
    // Columnas de distancia. "value" es el número grande, "unit" la unidad. Confirma cada tiempo.
    columns: [
      { value: "1", unit: "min", label: "Centro comercial" }, // [DATO] ejemplo
      { value: "3", unit: "min", label: "Transporte público" }, // [DATO] ejemplo
      { value: "7", unit: "min", label: "Centro de la ciudad" }, // [DATO] ejemplo
      { value: "11", unit: "min", label: "Autopista" }, // [DATO] ejemplo
    ],
    map: {
      pinLabel: "ALZA", // texto dentro del marcador central (usa el logotipo)
      pinNote: "Av. de ejemplo 100", // [DATO] ejemplo
      // Etiquetas del mapa. x, y en porcentaje del mapa (0 a 100).
      labels: [
        { x: 38, y: 15, text: "Parque" }, // [DATO] ejemplo
        { x: 57, y: 33, text: "Estación" }, // [DATO] ejemplo
        { x: 24, y: 41, text: "Plaza" }, // [DATO] ejemplo
        { x: 70, y: 58, text: "Centro comercial" }, // [DATO] ejemplo
        { x: 31, y: 82, text: "Periférico" }, // [DATO] ejemplo
        { x: 84, y: 80, text: "Autopista" }, // [DATO] ejemplo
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
    note: "8,000 m² de plaza, jardines y terrazas", // [DATO] ejemplo
  },

  /* ───────────── 9. Estatus (planta baja) ───────────── */
  status: {
    image: images.plantaBaja,
    headline: ["Estatus", "desde la entrada"],
    text: "Vestíbulos de 9 m de altura, recepción con control de acceso y 6 elevadores de alta velocidad por torre.", // [DATO] ejemplo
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
        text: "Vestíbulo principal de doble altura, zona de estar para visitas y acceso controlado a los núcleos de elevadores.", // [DATO] ejemplo
      },
      {
        number: "2",
        image: images.recepcion,
        text: "Recepción corporativa y salas de juntas compartidas para todas las empresas del edificio, con reservación en línea.", // [DATO] ejemplo
      },
      {
        number: "3",
        image: images.salaEspera,
        text: "Plantas tipo de 1,200 m², con altura libre de 2.9 m y piso técnico listo para tu proyecto.", // [DATO] ejemplo
      },
    ],
  },

  /* ───────────── 11. Elige una oficina + footer ───────────── */
  offices: {
    id: "oficinas",
    headline: ["Elige", "una oficina"],
    // Botones de cierre: abren WhatsApp con el mensaje listo. Sin número, WhatsApp deja elegir el contacto.
    // [DATO] ejemplo: pon el número de ventas, https://wa.me/52XXXXXXXXXX?text=...
    filters: [
      { label: "12 oficinas disponibles", href: `https://wa.me/?text=${encodeURIComponent("Hola, quiero información de las oficinas disponibles en ALZA.")}`, primary: true }, // [DATO] ejemplo: número de oficinas
      { label: "Buscar por superficie y nivel", href: `https://wa.me/?text=${encodeURIComponent("Hola, busco una oficina en ALZA. Superficie: ___ m². Nivel: ___.")}`, primary: false },
    ],
  },

  footer: {
    // textos entre letras (uno por hueco). Precios: total final en MXN, con IVA incluido (LFPC art. 7 Bis).
    between: ["© 2026 ALZA", "Precios desde $45,000 MXN/m², IVA incluido", "Ventas +52 55 0000 0000"], // [DATO] ejemplo
    // Sin enlace (href vacío) se muestra como texto. [DATO] ejemplo: pon la URL real de cada red.
    links: [
      { label: "Aviso de privacidad", href: `${base}/aviso-de-privacidad` },
      { label: "Instagram", href: "" }, // [DATO] https://instagram.com/tu-cuenta
      { label: "LinkedIn", href: "" }, // [DATO] https://linkedin.com/company/tu-empresa
      { label: "ventas@alza.example", href: "mailto:ventas@alza.example" }, // [DATO] ejemplo
    ],
    // [DATO] ejemplo: en un sitio real usa "Imágenes ilustrativas. Precios vigentes al [fecha]." Los precios anunciados
    // se respetan (LFPC art. 7), así que evita "sujetos a cambio sin previo aviso".
    legal: "Imágenes ilustrativas. ALZA es una marca de ejemplo: superficies, precios y fechas son ficticios.",
    credit: { label: "Diseño web por Somi City", href: "https://somi.city" },
  },

  /* ───────────── Aviso de privacidad (página /aviso-de-privacidad) ───────────── */
  // Aviso integral (LFPDPPP 2025, art. 15). Sustituye cada [DATO] con el texto del desarrollador.
  privacy: {
    title: "Aviso de privacidad",
    // Cada párrafo es un ejemplo ficticio: confirma razón social, domicilio, finalidades, transferencias y correo
    // con el desarrollador. Si agregas herramientas de medición o de publicidad, descríbelas aquí y permite rechazarlas.
    updated: "Última actualización: 4 de diciembre de 2026", // [DATO] ejemplo
    body: [
      "ALZA, marca de ejemplo, con domicilio en Avenida de ejemplo 100, colonia Centro, ciudad de ejemplo, es responsable del tratamiento de tus datos personales.", // [DATO] ejemplo
      "Usamos tu nombre, tu teléfono y tu correo para responder tus solicitudes de información, agendar visitas y darte seguimiento sobre las oficinas disponibles.", // [DATO] ejemplo
      "Este sitio no usa cookies de medición ni de publicidad. Solo guarda en tu navegador que ya cerraste el aviso de cookies.",
      "Para limitar el uso de tus datos, revocar tu consentimiento o ejercer tus derechos ARCO (acceso, rectificación, cancelación y oposición), escribe a privacidad@alza.example.", // [DATO] ejemplo
      "No compartimos tus datos con terceros sin tu consentimiento, salvo en los casos que permite la ley. Si este aviso cambia, publicamos la versión nueva en esta página con su fecha.", // [DATO] ejemplo
    ],
    back: "Volver al inicio",
  },
};

export type Site = typeof site;
export default site;
