/**
 * Configuración única del sitio.
 * Todo el contenido, imágenes, colores, fuentes, navegación y enlaces viven aquí.
 * Reemplaza cada [DATO] con información confirmada por el despacho antes de publicar.
 * Reglas de copy: es-MX, sin guiones largos, mayúscula solo al inicio de oración.
 */

export type DotPattern = string[]; // "." vacío, "o" acento, "x" tinta

export type PracticeArea = {
  slug: string;
  title: string;
  short: string;
  intro: string;
  image: string;
  icon: DotPattern;
  situations: string[];
  approach: { title: string; text: string }[];
};

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  image: string;
  caption: string;
  cedula: string;
  bio: string[];
  education: string[];
  areas: string[]; // slugs de áreas
  links: { label: string; href: string }[];
};

// Prefijo de la vista estática (SOMI_VISTA=1); vacío en la app normal.
const img = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/images/`;

const site = {
  /* ───────────── Marca ───────────── */
  brand: {
    name: "[DATO] Abogados", // nombre legal o comercial del despacho
    wordmark: "despacho", // texto del logotipo (minúsculas). Cámbialo por el nombre corto del despacho
    logo: "", // opcional: ruta a un SVG en /public (ej. "/logo.svg"). Si está vacío se usa el wordmark
    tagline: "Estrategia legal",
    description:
      "Despacho de abogados en [DATO]. Asesoría y defensa para empresas y personas con estrategia, claridad y trato directo.",
    locale: "es-MX",
    url: "https://[DATO].mx",
  },

  /* ───────────── Diseño ───────────── */
  theme: {
    colors: {
      paper: "#FAFAF9", // fondo principal
      ink: "#1E242B", // texto principal
      mist: "#E5E9EF", // fondos de sección
      line: "#D9DEE5", // filetes
      muted: "#8A9099", // texto secundario
      accent: "#2F72E8", // palabras clave, hover y CTA del menú
      night: "#04121F", // fondos oscuros sobre imagen
      black: "#000000", // botones y footer
    },
    fonts: {
      // Kit de Adobe Fonts de Somi (solo sirve en los dominios autorizados de Somi).
      // Para tu sitio: pon aquí la URL de tu propio kit y sus familias, o deja "" para usar solo Inter Tight.
      adobeKitCss: "https://use.typekit.net/yxy1zur.css",
      display: '"neue-haas-grotesk-display"',
      text: '"neue-haas-grotesk-text"',
      // Respaldo gratuito (Google Fonts vía next/font) si el kit no carga: Inter Tight.
    },
  },

  /* ───────────── Navegación ───────────── */
  nav: {
    main: [
      { label: "Áreas", href: "/areas" },
      { label: "Equipo", href: "/equipo" },
      { label: "Despacho", href: "/despacho" },
    ],
    menu: [
      { label: "Áreas de práctica", href: "/areas" },
      { label: "Equipo", href: "/equipo" },
      { label: "El despacho", href: "/despacho" },
      { label: "Contacto", href: "/contacto" },
    ],
    cta: { label: "Contacto", href: "/contacto" },
    menuLabel: "Menú",
    closeLabel: "Cerrar",
  },

  /* ───────────── Contacto ───────────── */
  contact: {
    address: "[DATO] Calle y número, colonia, C.P., ciudad, estado",
    mapUrl: "https://maps.google.com/?q=[DATO]",
    email: "[DATO]@[DATO].mx",
    phone: "[DATO]",
    whatsapp: "[DATO]", // solo dígitos con lada, ej. 52XXXXXXXXXX
    hours: "[DATO] Horario de atención",
    // Endpoint del formulario (Formspree, Basin, API propia). Vacío = abre el correo del usuario.
    formAction: "",
  },

  /* ───────────── Imágenes ───────────── */
  images: {
    hero: `${img}hero-torres.webp`,
    idea: `${img}ciudad-noche.webp`,
    paths: `${img}vidrio-torres.webp`,
    approach: `${img}mar-oscuro.webp`,
    interlude: `${img}ola.webp`,
    founderStrip: `${img}ciudad-azul.webp`,
    firstStep: `${img}biblioteca.webp`,
    contact: `${img}ciudad-azul.webp`,
    about: `${img}justicia.webp`,
    ogImage: `${img}hero-torres.webp`,
  },

  /* ───────────── Home ───────────── */
  home: {
    hero: {
      title: ["Defensa", "clara"],
      lead: "Resolvemos conflictos legales con estrategia, antes de un juicio y durante él.",
      featuredAreas: ["litigio", "corporativo", "laboral"], // slugs
      cta: { label: "Cómo te ayudamos", href: "#como-ayudamos" },
    },
    idea: {
      label: "La idea",
      aside: "Un pleito es una distracción.",
      title: "Todo conflicto tiene un costo. Cómo lo enfrentas, también.",
      note: "([DATO] nombre del despacho, fundado en [DATO])",
      heading: "Un juicio cuesta más que dinero",
      highlight: ["más", "dinero"],
      paragraphs: [
        "Consume tiempo, desgasta relaciones y te saca de lo importante. Por eso buscamos la ruta que proteja tu patrimonio y tu operación, no solo la que gane en tribunales.",
        "Combinamos negociación, prevención y litigio para que cada decisión legal tenga sentido para tu negocio o tu familia.",
      ],
      cta: { label: "Conoce cómo trabajamos", href: "#proceso" },
    },
    stats: {
      label: "En cifras",
      items: [
        { value: "[DATO]", label: "Asuntos atendidos" },
        { value: "[DATO]", label: "Años de práctica" },
        { value: "[DATO]", label: "Abogados en el equipo" },
      ],
    },
    paths: {
      heading: "Cómo te ayudamos",
      label: "Empieza aquí",
      title: "Elige tu camino",
      cards: [
        { title: "¿Diriges una empresa?", link: "Conoce nuestras áreas de práctica", href: "/areas" },
        { title: "¿Trabajas en el área jurídica de una empresa?", link: "Apoyo externo para tu equipo legal", href: "/areas/corporativo" },
        { title: "¿Buscas a un abogado en particular?", link: "Conoce al equipo", href: "/equipo" },
        { title: "¿Tienes un asunto urgente?", link: "Hablemos hoy", href: "/contacto" },
      ],
    },
    areas: {
      heading: "Áreas de práctica",
      label: "Lo que hacemos",
      title: "Cada asunto pide su propia ruta.",
      highlight: ["propia"],
      note: "(Más allá del tribunal)",
      text: "Algunos conflictos se ganan en juicio. Muchos otros se evitan con un buen contrato o se resuelven mejor con una negociación firme o una mediación a tiempo. Te ayudamos a elegir la vía que mejor cuide tus intereses.",
      cardLink: "Ver más",
      cta: { label: "Agenda una consulta", href: "/contacto" },
    },
    approach: {
      heading: "Enfoque",
      label: "Nuestro método",
      title: "Del conflicto a la decisión",
      highlight: ["decisión"],
      text: "Sea un juicio en curso o una negociación importante, cada asunto tiene algo que proteger y algo que ganar.",
      principles: [
        {
          title: "Ganar un juicio no siempre es ganar.",
          text: [
            "A veces la sentencia llega tarde o cuesta más de lo que resuelve.",
            "Medimos el éxito por cómo queda tu negocio o tu familia al final, no solo por el fallo.",
          ],
        },
        {
          title: "Prevenir cuesta menos que litigar.",
          text: [
            "Contratos claros, políticas internas y acuerdos bien documentados evitan muchos pleitos.",
            "Revisamos tus riesgos antes de que se conviertan en demandas.",
          ],
        },
        {
          title: "Hablamos claro.",
          text: [
            "Te explicamos opciones, riesgos y tiempos estimados sin tecnicismos.",
            "Tú decides con información completa en cada etapa.",
          ],
        },
        {
          title: "Cuidamos tus recursos.",
          text: [
            "Planeamos el asunto desde el inicio para no gastar recursos en pasos que no suman.",
            "Acordamos contigo el alcance y la forma de trabajo antes de empezar.",
          ],
        },
      ],
      prevLabel: "Anterior",
      nextLabel: "Siguiente",
    },
    process: {
      heading: "Cómo trabajamos",
      label: "El proceso",
      steps: ["Escuchamos", "Diagnosticamos", "Actuamos", "Acompañamos"],
      cta: { label: "Empieza hoy", href: "/contacto" },
    },
    interlude: {
      left: "Defensa clara",
      center: "Estrategia legal",
      right: { label: "Contáctanos", href: "/contacto" },
    },
    founder: {
      heading: "Socio fundador",
      label: "Quién te acompaña",
      quote: "“[DATO] Cita breve de un directorio legal, colega o cliente, con su autorización.”",
      quoteSource: "[DATO] Fuente de la cita",
      member: "socio-fundador", // slug en team
      aboutLabel: "(Sobre el socio)",
      socialsLabel: "Redes:",
      cta: { label: "Ver perfil", href: "/equipo/socio-fundador" },
    },
    firstStep: {
      heading: "Primer paso",
      label: "Atención directa",
      title: ["Asesoría legal.", "Sin rodeos."],
      text: "Pedir ayuda legal no debería ser complicado. Elige cómo quieres platicarnos tu caso.",
      cta: { label: "Agenda tu consulta", href: "/contacto" },
      options: [
        { title: "Videollamada", text: "Platícanos tu asunto desde donde estés.", link: "Agendar", href: "/contacto" },
        { title: "Visita en oficina", text: "Te recibimos en nuestras oficinas en [DATO].", link: "Ver ubicación", href: "/contacto" },
      ],
    },
    closing: {
      title: "¿Quieres decidir con claridad?",
      text: "Elige la estrategia antes que el desgaste.",
      cta: { label: "Contáctanos", href: "/contacto" },
    },
  },

  /* ───────────── Áreas de práctica ───────────── */
  areasPage: {
    title: "Áreas de práctica",
    label: "Lo que hacemos",
    lead: "Asesoría preventiva, negociación y defensa en tribunales. Elige el área de tu asunto.",
    situationsLabel: "En qué te ayudamos",
    approachLabel: "Cómo lo abordamos",
    relatedLabel: "Otras áreas",
  },
  areas: [
    {
      slug: "litigio",
      title: "Litigio civil y mercantil",
      short: "Representación en juicios civiles y mercantiles, de la demanda a la ejecución.",
      intro:
        "Te representamos en juicios civiles y mercantiles con una estrategia clara desde el primer escrito, y en cada etapa revisamos si conviene negociar.",
      image: `${img}justicia.webp`,
      icon: ["..oo.oo.", ".oooxooo", ".ooxxoo.", "..oo.oo."],
      situations: [
        "Incumplimiento de contratos y cobro de adeudos",
        "Juicios ordinarios, ejecutivos y orales mercantiles",
        "Controversias entre socios o accionistas",
        "Recursos de apelación y ejecución de sentencias",
      ],
      approach: [
        { title: "Diagnóstico", text: "Revisamos documentos, plazos y riesgos para definir si conviene demandar, defender o negociar." },
        { title: "Estrategia", text: "Planeamos pruebas, tiempos estimados y escenarios posibles contigo." },
        { title: "Seguimiento", text: "Te informamos de cada actuación relevante y de las decisiones que requiere el asunto." },
      ],
    },
    {
      slug: "corporativo",
      title: "Derecho corporativo",
      short: "Constitución de sociedades, gobierno corporativo y contratos para operar con orden.",
      intro:
        "Acompañamos a empresas en su estructura legal, sus contratos y sus decisiones de socios para que crezcan con menos riesgos.",
      image: `${img}vidrio-torres.webp`,
      icon: ["...oo...", "..oxxo..", ".oooooo.", "oooooooo"],
      situations: [
        "Constitución de sociedades y reformas estatutarias",
        "Asambleas, actas y libros corporativos",
        "Contratos comerciales, de suministro y de servicios",
        "Acuerdos entre socios y protocolos familiares",
      ],
      approach: [
        { title: "Orden", text: "Revisamos tu documentación corporativa y detectamos pendientes." },
        { title: "Prevención", text: "Redactamos contratos y acuerdos pensando en los conflictos que pueden surgir." },
        { title: "Acompañamiento", text: "Funcionamos como área legal externa cuando tu empresa lo necesita." },
      ],
    },
    {
      slug: "laboral",
      title: "Derecho laboral",
      short: "Prevención y defensa patronal ante conflictos con trabajadores.",
      intro:
        "Ayudamos a empresas a cumplir con la ley laboral y a atender conciliaciones y juicios con una postura firme y bien documentada.",
      image: `${img}biblioteca.webp`,
      icon: ["x..x..x.", "oooooooo", "oooooooo", ".oo..oo."],
      situations: [
        "Contratos individuales y reglamentos interiores de trabajo",
        "Conciliación prejudicial ante el Centro de Conciliación que corresponda",
        "Juicios laborales y defensa patronal",
        "Auditorías de cumplimiento laboral",
      ],
      approach: [
        { title: "Cumplimiento", text: "Revisamos contratos, políticas y expedientes de personal." },
        { title: "Conciliación", text: "Buscamos acuerdos sostenibles antes de llegar a juicio." },
        { title: "Defensa", text: "Si hay juicio, preparamos la defensa con pruebas y documentación." },
      ],
    },
    {
      slug: "fiscal",
      title: "Derecho fiscal",
      short: "Defensa ante autoridades fiscales y planeación con apego a la ley.",
      intro:
        "Atendemos revisiones, créditos fiscales y medios de defensa, y trabajamos con tu contador para reducir riesgos.",
      image: `${img}ciudad-noche.webp`,
      icon: ["....x...", "...ooo..", "..ooooo.", "oooooooo"],
      situations: [
        "Revisiones y auditorías de la autoridad fiscal",
        "Recursos de revocación y juicios de nulidad",
        "Créditos fiscales y embargos",
        "Consultas y opiniones fiscales",
      ],
      approach: [
        { title: "Revisión", text: "Analizamos el acto de autoridad y los plazos para responder." },
        { title: "Defensa", text: "Elegimos el medio de defensa adecuado para tu caso." },
        { title: "Prevención", text: "Te ayudamos a documentar operaciones para futuras revisiones." },
      ],
    },
    {
      slug: "amparo",
      title: "Amparo y derecho constitucional",
      short: "Protección de tus derechos frente a actos de autoridad.",
      intro:
        "Promovemos juicios de amparo contra actos de autoridad que afecten tus derechos o los de tu empresa.",
      image: `${img}justicia.webp`,
      icon: ["oo.oo.oo", "oo.ox.oo", ".oo..oo.", "..oooo.."],
      situations: [
        "Amparo indirecto contra actos administrativos",
        "Amparo directo contra sentencias definitivas",
        "Suspensión del acto reclamado",
        "Asesoría en procedimientos administrativos",
      ],
      approach: [
        { title: "Análisis", text: "Identificamos el acto reclamado, la autoridad responsable y los plazos." },
        { title: "Promoción", text: "Preparamos la demanda y solicitamos la suspensión cuando procede." },
        { title: "Seguimiento", text: "Atendemos audiencias, recursos y cumplimiento de la sentencia." },
      ],
    },
    {
      slug: "mediacion",
      title: "Mediación y arbitraje",
      short: "Soluciones alternas para resolver sin un juicio largo.",
      intro:
        "Te asesoramos y representamos en mediaciones y arbitrajes cuando un acuerdo o un procedimiento privado protege mejor tus intereses.",
      image: `${img}mar-oscuro.webp`,
      icon: ["o.o..o.o", "oooxxooo", ".oooooo.", "...oo..."],
      situations: [
        "Mediación entre socios, clientes o proveedores",
        "Arbitraje comercial nacional",
        "Cláusulas de solución de controversias",
        "Negociación de convenios y transacciones",
      ],
      approach: [
        { title: "Evaluación", text: "Analizamos si tu asunto es apto para mediación o arbitraje." },
        { title: "Preparación", text: "Definimos tus objetivos y márgenes de negociación." },
        { title: "Acuerdo", text: "Documentamos el convenio para que sea claro y exigible." },
      ],
    },
  ] satisfies PracticeArea[],

  /* ───────────── Equipo ───────────── */
  teamPage: {
    title: "Equipo",
    label: "Quién te acompaña",
    lead: "Abogados que conocen tu asunto a fondo y te explican cada paso.",
    cedulaLabel: "Cédula profesional",
    educationLabel: "Formación",
    areasLabel: "Áreas",
    backLabel: "Volver al equipo",
  },
  team: [
    {
      slug: "socio-fundador",
      name: "[DATO] Nombre del socio fundador",
      role: "Socio fundador",
      image: `${img}fundador.webp`,
      caption: "([DATO] Nombre, ciudad, año)",
      cedula: "[DATO]",
      bio: [
        "[DATO] Semblanza breve: formación, trayectoria y tipo de asuntos que atiende.",
        "[DATO] Segundo párrafo: cómo trabaja con sus clientes y en qué se enfoca hoy.",
      ],
      education: ["[DATO] Licenciatura en Derecho, institución", "[DATO] Posgrado, institución"],
      areas: ["litigio", "mediacion"],
      links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/[DATO]" }],
    },
    {
      slug: "socio-2",
      name: "[DATO] Nombre",
      role: "[DATO] Socio o asociado",
      image: `${img}equipo-1.webp`,
      caption: "([DATO] Nombre, ciudad, año)",
      cedula: "[DATO]",
      bio: ["[DATO] Semblanza breve del abogado."],
      education: ["[DATO] Licenciatura en Derecho, institución"],
      areas: ["corporativo", "fiscal"],
      links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/[DATO]" }],
    },
    {
      slug: "asociada-1",
      name: "[DATO] Nombre",
      role: "[DATO] Asociada",
      image: `${img}equipo-2.webp`,
      caption: "([DATO] Nombre, ciudad, año)",
      cedula: "[DATO]",
      bio: ["[DATO] Semblanza breve de la abogada."],
      education: ["[DATO] Licenciatura en Derecho, institución"],
      areas: ["laboral", "amparo"],
      links: [{ label: "LinkedIn", href: "https://www.linkedin.com/in/[DATO]" }],
    },
  ] satisfies TeamMember[],

  /* ───────────── El despacho ───────────── */
  aboutPage: {
    title: "El despacho",
    label: "Quiénes somos",
    lead: "[DATO] Dos o tres líneas sobre el origen del despacho y su forma de trabajar.",
    story: [
      "[DATO] Historia breve: cuándo y dónde nació el despacho y a quién atiende.",
      "[DATO] Qué lo distingue en la práctica diaria, con hechos verificables.",
    ],
    valuesLabel: "Lo que nos guía",
  },

  /* ───────────── Contacto ───────────── */
  contactPage: {
    title: "Aquí estamos",
    label: "Escríbenos",
    lead: "Empezar es sencillo. Cuéntanos tu situación y te ayudamos a ver el camino.",
    cardTitle: "Contacto",
    addressLabel: "Dirección:",
    mapLabel: "(Ver mapa)",
    emailLabel: "Correo:",
    phoneLabel: "Teléfono / WhatsApp:",
    hoursLabel: "Horario:",
    form: {
      title: "Cuéntanos tu caso",
      name: "Nombre",
      email: "Correo",
      phone: "Teléfono (opcional)",
      topic: "Área de tu asunto",
      message: "Mensaje",
      privacy: "He leído y acepto el aviso de privacidad.",
      submit: "Enviar mensaje",
      sent: "Gracias. Recibimos tu mensaje y te contactaremos pronto.",
    },
  },

  /* ───────────── Legal y footer ───────────── */
  privacyPage: {
    title: "Aviso de privacidad",
    body: [
      "[DATO] Texto completo del aviso de privacidad conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.",
      "[DATO] Responsable, finalidades, datos recabados, derechos ARCO y medios de contacto.",
    ],
  },
  footer: {
    contactLabel: "Contacto",
    columns: [
      { title: "Páginas", links: [ { label: "Inicio", href: "/" }, { label: "Áreas", href: "/areas" }, { label: "Equipo", href: "/equipo" }, { label: "Despacho", href: "/despacho" } ] },
      { title: "Áreas", href: "/areas", fromAreas: true, links: [] as { label: string; href: string }[] },
      { title: "Despacho", links: [ { label: "Socio fundador", href: "/equipo/socio-fundador" }, { label: "Contacto", href: "/contacto" }, { label: "Aviso de privacidad", href: "/aviso-de-privacidad" } ] },
    ],
    legal: [{ label: "Aviso de privacidad", href: "/aviso-de-privacidad" }],
    rights: "Todos los derechos reservados.",
    year: new Date().getFullYear(),
  },
  notFound: {
    title: "Error 404",
    text: "Esta página no existe o cambió de lugar.",
    cta: { label: "Volver al inicio", href: "/" },
  },
};

export default site;
export type SiteConfig = typeof site;
