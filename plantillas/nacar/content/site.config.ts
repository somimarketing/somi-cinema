/**
 * Nácar · plantilla de clínica dental y estética (Somi XL)
 * --------------------------------------------------------
 * TODO el contenido del sitio vive aquí: textos, imágenes, colores,
 * tipografías y enlaces. Todo lo marcado con [DATO] es un hecho de la
 * clínica que hay que confirmar antes de publicar. No inventes precios,
 * cifras, nombres, cédulas ni testimonios.
 *
 * Reglas de copy: español de México, sin guiones largos, sin mayúsculas
 * sostenidas, sin promesas de resultados médicos.
 */

export type Photo = {
  src: string; // ruta en /public o URL de images.pexels.com / images.unsplash.com
  alt: string;
  width: number;
  height: number;
  /** Encuadre CSS (object-position). Útil al recortar retratos. */
  focus?: string;
  credit?: string;
};

// En la vista estática de Somi el sitio vive bajo un subdirectorio; en tu sitio queda vacío.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const photo = (file: string, alt: string, width: number, height: number, credit: string, focus?: string): Photo => ({
  src: `${base}/images/${file}`,
  alt,
  width,
  height,
  credit,
  focus,
});

/* Imágenes: fotos libres de Pexels, graduadas en cálido. Son de referencia:
   cámbialas por fotos reales de la clínica y su equipo, manteniendo el
   ancho y alto reales del archivo. */
export const images = {
  heroSmile: photo("doctora-espejo.webp", "Especialista con cubrebocas y guantes, vista desde el sillón dental", 2000, 1335, "Foto del cliente · licencia por confirmar", "48% 32%"),
  smileLips: photo("sonrisa-labios.webp", "Primer plano de una sonrisa natural", 1600, 1068, "Pexels · pexels.com/photo/3762453", "50% 50%"),
  smileWind: photo("sonrisa-viento.webp", "Mujer sonriendo con el cabello movido por el viento", 1066, 1600, "Pexels · pexels.com/photo/18392646", "50% 45%"),
  shadeGuide: photo("guia-color.webp", "Guía de tonos dentales sostenida con guantes", 1600, 1066, "Pexels · pexels.com/photo/5355899", "50% 50%"),
  aligner: photo("alineador.webp", "Persona colocándose un alineador transparente", 1600, 1274, "Pexels · pexels.com/photo/11887613", "50% 40%"),
  implantModels: photo("modelos-implante.webp", "Modelos dentales impresos sobre fondo oscuro", 1200, 1600, "Pexels · pexels.com/photo/33800640", "50% 45%"),
  mirror: photo("espejo-dental.webp", "Espejo y explorador dental sobre fondo claro", 1600, 1066, "Pexels · pexels.com/photo/7787975", "60% 50%"),
  facialBrush: photo("facial-pincel.webp", "Aplicación de mascarilla facial con pincel", 1066, 1600, "Pexels · pexels.com/photo/37229298", "50% 40%"),
  facialStone: photo("facial-guasha.webp", "Masaje facial con rodillo de cuarzo", 1600, 1068, "Pexels · pexels.com/photo/6663564", "50% 50%"),
  skinRoutine: photo("piel-rutina.webp", "Mujer aplicándose crema en el rostro", 1066, 1600, "Pexels · pexels.com/photo/6810869", "50% 35%"),
  consultScan: photo("consulta-escaneo.webp", "Especialista explicando un escaneo dental en pantalla", 1600, 1066, "Pexels · pexels.com/photo/31017708", "40% 50%"),
  diagnosis: photo("diagnostico-pantalla.webp", "Dos especialistas revisando un modelo digital en el monitor", 1600, 1600, "Pexels · pexels.com/photo/9951392", "50% 50%"),
  planModel: photo("plan-modelo.webp", "Especialista mostrando un modelo dental a una paciente", 1600, 1066, "Pexels · pexels.com/photo/12746003", "45% 40%"),
  followUp: photo("seguimiento-silla.webp", "Paciente conversando tranquila en el sillón dental", 1066, 1600, "Pexels · pexels.com/photo/4269368", "40% 40%"),
  roomArch: photo("sala-arco.webp", "Sala de espera con arco, sillón y luz natural", 1068, 1600, "Pexels · pexels.com/photo/6615806", "50% 60%"),
  chair: photo("sillon-dental.webp", "Sillón dental en tono arena", 1600, 1066, "Pexels · pexels.com/photo/532786", "40% 50%"),
  archShadow: photo("arco-sombra.webp", "Luz de la tarde sobre un muro con arco", 1200, 1600, "Pexels · pexels.com/photo/17885652", "50% 60%"),
  vaseRing: photo("jarron-anillo.webp", "Jarrón blanco con espiga seca sobre fondo arena", 1066, 1600, "Pexels · pexels.com/photo/6952333", "50% 55%"),
  stoneLight: photo("luz-piedra.webp", "Luz del sol sobre piso y muro de travertino", 1066, 1600, "Pexels · pexels.com/photo/11540258", "50% 60%"),
  vasePlinth: photo("jarron-plinto.webp", "Jarrón blanco sobre pedestal de mármol", 1066, 1600, "Pexels · pexels.com/photo/4207780", "50% 55%"),
  gardenStone: photo("travertino-jardin.webp", "Muro de travertino junto a un jardín bajo luz suave", 1200, 1600, "Pexels · pexels.com/photo/17345897", "50% 55%"),
  wallLight: photo("luz-muro.webp", "Franja de sol sobre un muro de mosaico claro", 1066, 1600, "Pexels · pexels.com/photo/11962932", "50% 50%"),
  doctorOne: photo("doctora-uno.webp", "Retrato de especialista con uniforme oscuro", 1066, 1600, "Pexels · pexels.com/photo/31043310", "50% 25%"),
  doctorTwo: photo("doctora-dos.webp", "Especialista revisando una radiografía panorámica", 1066, 1600, "Pexels · pexels.com/photo/20596941", "50% 30%"),
  doctorThree: photo("doctor-tres.webp", "Especialista sonriendo mientras sostiene un alineador", 1066, 1600, "Pexels · pexels.com/photo/4270087", "50% 25%"),
} satisfies Record<string, Photo>;

/* WhatsApp: número en formato internacional sin signos ni espacios,
   por ejemplo 5216221234567. Vacío, los botones abren WhatsApp sin
   destinatario. En la vista de muestra cada [DATO] lleva un valor de ejemplo
   ficticio, marcado "// [DATO] ejemplo". */
const whatsapp = {
  number: "", // [DATO] ejemplo: vacío a propósito
  defaultMessage: "Hola, me gustaría agendar una valoración.",
};

const site = {
  brand: {
    name: "Nácar",
    descriptor: "Clínica dental y estética",
    tagline: "Odontología estética y cuidado de la piel",
    description:
      "Clínica de odontología estética y cuidado facial en ciudad de ejemplo. Valoración sin prisa, opciones explicadas con claridad y citas por WhatsApp.", // [DATO] ejemplo
    url: "https://nacar.example", // [DATO] ejemplo
    city: "Ciudad de ejemplo, Jalisco", // [DATO] ejemplo
  },

  theme: {
    colors: {
      porcelain: "#F4F1EB", // fondo principal
      shell: "#EAE4D9", // superficie secundaria
      ink: "#1C1E1A", // texto
      muted: "#6F6A60", // texto secundario
      line: "rgba(28, 30, 26, 0.14)",
      olive: "#272B23", // secciones oscuras
      oliveSoft: "#3A3F34",
      accent: "#B4664B", // arcilla: detalles mínimos
      pearl: "#FBFAF7",
    },
    /* Títulos: Neue Haas Grotesk Display del kit de Adobe Fonts; texto: Inter con next/font. Ambas en app/layout.tsx.
       Para cambiarlas, edita ese archivo; aquí solo quedan como referencia. */
    fonts: { display: "neue-haas-grotesk-display (Adobe Fonts, kit mwl5cya)", text: "Inter" },
  },

  whatsapp,

  nav: {
    links: [
      { label: "Tratamientos", href: "#tratamientos" },
      { label: "Primera visita", href: "#visita" },
      { label: "La clínica", href: "#clinica" },
      { label: "Equipo", href: "#equipo" },
      { label: "Preguntas", href: "#preguntas" },
    ],
    cta: "Agendar por WhatsApp",
    ctaShort: "Agendar",
  },

  hero: {
    lineOne: "Una sonrisa",
    lineTwo: "que se siente",
    accentWord: "tuya.",
    intro: "Odontología estética y cuidado de la piel en ciudad de ejemplo. Sin prisa, sin letra chica, con todo explicado antes de empezar.", // [DATO] ejemplo
    cta: "Agendar valoración",
    secondary: "Ver tratamientos",
    image: images.heroSmile,
    caption: "Valoración con cita previa",
    overlayTitle: "Odontología estética y cuidado de la piel,",
    overlayAccent: "en un solo lugar.",
    overlayNote: "Ciudad de ejemplo, Jalisco · Atención con cita", // [DATO] ejemplo
    scrollHint: "Desliza",
  },

  manifesto: {
    label: "Cómo trabajamos",
    text: "Aquí nadie te apura. Primero escuchamos lo que quieres cambiar y lo que no. Después revisamos con calma, te mostramos tus opciones con su tiempo y su costo, y solo entonces decides.",
    note: "Cada plan se arma después de una valoración en persona. Los resultados varían en cada paciente.",
    images: [images.vasePlinth, images.wallLight],
  },

  treatments: {
    label: "Tratamientos",
    title: "Lo que hacemos,",
    titleAccent: "explicado sin prisa.",
    intro: "Toca un tratamiento para leer de qué se trata y preguntar por WhatsApp. La duración y el costo se definen en tu valoración.",
    askLabel: "Preguntar por este tratamiento",
    groups: { dental: "Sonrisa", skin: "Piel" },
    items: [
      {
        name: "Diseño de sonrisa",
        group: "dental",
        summary: "Un plan para la forma, el tono y la proporción de tu sonrisa.",
        detail: "Analizamos tu rostro, tus dientes y tus encías para proponer cambios que se vean naturales en ti. Puedes ver una simulación antes de decidir.",
        image: images.smileLips,
      },
      {
        name: "Blanqueamiento",
        group: "dental",
        summary: "Aclarar el tono de tus dientes con supervisión profesional.",
        detail: "Primero revisamos que tus dientes y encías estén sanos. El cambio de tono depende de cada persona; te explicamos qué esperar antes de empezar.",
        image: images.smileWind,
      },
      {
        name: "Carillas",
        group: "dental",
        summary: "Láminas delgadas que corrigen forma, tamaño o color.",
        detail: "Elegimos el material y el tono contigo, con guía de color y prueba previa. Te explicamos el cuidado que necesitan a largo plazo.",
        image: images.shadeGuide,
      },
      {
        name: "Ortodoncia invisible",
        group: "dental",
        summary: "Alineadores transparentes para mover tus dientes poco a poco.",
        detail: "Planeamos el movimiento en digital y te damos seguimiento en cada etapa. La duración depende de tu caso y de que uses los alineadores como se indica.",
        image: images.aligner,
      },
      {
        name: "Implantes y rehabilitación",
        group: "dental",
        summary: "Reponer piezas para volver a morder y sonreír con confianza.",
        detail: "Valoramos tu hueso y tu salud general antes de proponer un plan. Te explicamos cada fase, sus tiempos y sus cuidados.",
        image: images.implantModels,
      },
      {
        name: "Limpieza y prevención",
        group: "dental",
        summary: "La base de todo: revisión, limpieza y un plan para cuidarte en casa.",
        detail: "Una revisión completa con limpieza profesional. Te decimos cada cuánto conviene volver según tu caso.",
        image: images.mirror,
      },
      {
        name: "Tratamientos faciales",
        group: "skin",
        summary: "Protocolos de limpieza, hidratación y luminosidad para tu piel.",
        detail: "Revisamos tu tipo de piel y tu rutina antes de recomendar un protocolo: limpieza profunda, hidratación, exfoliación suave y luz LED.", // [DATO] ejemplo
        image: images.facialBrush,
      },
      {
        name: "Cuidado de la piel",
        group: "skin",
        summary: "Una rutina hecha para ti, con seguimiento profesional.",
        detail: "Te ayudamos a ordenar tu rutina con productos y hábitos adecuados para tu piel, con dermocosméticos que encuentras en farmacia.", // [DATO] ejemplo
        image: images.facialStone,
      },
    ],
  },

  visit: {
    label: "Primera visita",
    title: "Tu primera visita,",
    titleAccent: "paso a paso.",
    intro: "Sabes qué va a pasar antes de llegar. Así se ve una valoración en Nácar.",
    steps: [
      {
        title: "Te escuchamos",
        text: "Platicamos de lo que te gustaría cambiar, de tu historial y de cualquier miedo que traigas. Sin prisa.",
        image: images.consultScan,
      },
      {
        title: "Revisamos a fondo",
        text: "Exploración clínica y, si hace falta, fotos y estudios de imagen para ver lo que no se ve a simple vista.",
        image: images.diagnosis,
      },
      {
        title: "Te explicamos tus opciones",
        text: "Te mostramos cada alternativa con sus tiempos, sus cuidados y su costo por escrito. Tú decides sin presión.",
        image: images.planModel,
      },
      {
        title: "Te acompañamos",
        text: "Si decides empezar, agendamos cada cita y te damos seguimiento. Si tienes dudas, nos escribes por WhatsApp.",
        image: images.followUp,
      },
    ],
    duration: "La valoración dura unos 45 minutos", // [DATO] ejemplo
  },

  clinic: {
    label: "La clínica",
    title: "Un lugar hecho para",
    titleAccent: "bajar el pulso.",
    text: "Luz natural, materiales cálidos y silencio. Pensamos cada espacio para que una cita con el dentista se sienta como una pausa en tu día.",
    gallery: [images.roomArch, images.chair, images.vaseRing, images.stoneLight],
    facts: [
      { label: "Dirección", value: "Calle de ejemplo 123, colonia Centro" }, // [DATO] ejemplo
      { label: "Horario", value: "Lunes a viernes de 9:00 a 19:00, sábado de 9:00 a 14:00" }, // [DATO] ejemplo
      { label: "Estacionamiento", value: "Sí, frente a la clínica" }, // [DATO] ejemplo
      { label: "Formas de pago", value: "Efectivo, tarjeta y transferencia" }, // [DATO] ejemplo
    ],
    mapLabel: "Abrir en Google Maps",
    mapUrl: "#clinica", // [DATO] ejemplo: enlace a Google Maps
  },

  team: {
    label: "Equipo",
    title: "Quién te atiende",
    intro: "Especialistas que te explican lo que ven y te dicen lo que no hace falta hacer.",
    members: [
      { name: "Dra. Sofía Garza", role: "Odontología estética", license: "Cédula profesional: ejemplo", image: images.doctorOne }, // [DATO] ejemplo
      { name: "Dra. Paula Méndez", role: "Ortodoncia", license: "Cédula profesional: ejemplo", image: images.doctorTwo }, // [DATO] ejemplo
      { name: "Dr. Andrés Villalobos", role: "Implantes y rehabilitación", license: "Cédula profesional: ejemplo", image: images.doctorThree }, // [DATO] ejemplo
    ],
    note: "Fotos de referencia. Sustitúyelas por retratos reales del equipo.",
  },

  testimonial: {
    label: "Pacientes",
    quote: "Llegué con miedo y salí con un plan claro, por escrito y sin presión. Me explicaron todo dos veces.", // [DATO] ejemplo: testimonio real, con autorización por escrito
    author: "Paciente de ejemplo", // [DATO] ejemplo
    detail: "Testimonio de muestra", // [DATO] ejemplo
    image: images.archShadow,
  },

  faq: {
    label: "Preguntas",
    title: "Antes de tu cita",
    items: [
      {
        q: "¿Cuánto cuesta la valoración?",
        a: "La valoración cuesta $500 MXN y se descuenta de tu tratamiento si decides empezar con nosotros.", // [DATO] ejemplo
      },
      {
        q: "¿Cómo agendo?",
        a: "Escríbenos por WhatsApp con tu nombre y lo que te interesa. Te respondemos con los horarios disponibles.",
      },
      {
        q: "¿Me van a dar un presupuesto antes de empezar?",
        a: "Sí. Después de la valoración te explicamos tus opciones y te entregamos el plan con su costo para que lo pienses con calma.",
      },
      {
        q: "¿Aceptan seguros o meses sin intereses?",
        a: "Aceptamos tarjetas de crédito y débito, y meses sin intereses con bancos participantes. Por ahora no trabajamos con seguros de gastos médicos.", // [DATO] ejemplo
      },
      {
        q: "Me da miedo el dentista. ¿Qué hago?",
        a: "Dínoslo desde el primer mensaje. Vamos a tu ritmo, te explicamos cada paso antes de hacerlo y puedes pedir una pausa cuando quieras.",
      },
      {
        q: "¿Atienden a niños?",
        a: "Atendemos a partir de los 12 años. Para niños más pequeños te recomendamos a un odontopediatra.", // [DATO] ejemplo
      },
    ],
  },

  closing: {
    title: "Tu valoración empieza",
    titleAccent: "con un mensaje.",
    text: "Cuéntanos qué te gustaría cambiar. Te respondemos con horarios y lo que necesitas saber antes de venir.",
    cta: "Escribir por WhatsApp",
    image: images.gardenStone,
    hours: "Respondemos por WhatsApp de lunes a sábado, de 9:00 a 19:00", // [DATO] ejemplo
  },

  footer: {
    contact: [
      { label: "WhatsApp", value: "+52 55 0000 0000" }, // [DATO] ejemplo
      { label: "Correo", value: "hola@nacar.example" }, // [DATO] ejemplo
      { label: "Instagram", value: "@nacar.ejemplo", href: "#" }, // [DATO] ejemplo
    ],
    legal: {
      sanitaryLead: "Responsable sanitario: Dra. Sofía Garza, cédula profesional: ejemplo", // [DATO] ejemplo
      adNotice: "Aviso de publicidad COFEPRIS: ejemplo", // [DATO] ejemplo
      disclaimer: "La información de este sitio es orientativa y no sustituye una valoración profesional. Los resultados varían en cada paciente.",
      privacyLabel: "Aviso de privacidad",
      privacyHref: `${base}/aviso-de-privacidad`,
    },
    credit: { label: "Sitio hecho con Somi XL", href: "https://xl.somi.city" },
    backToTop: "Volver arriba",
  },

  privacy: {
    title: "Aviso de privacidad",
    updated: "Última actualización: noviembre de 2026", // [DATO] ejemplo
    body: [
      "Nácar, clínica de ejemplo con domicilio en Calle de ejemplo 123, colonia Centro, ciudad de ejemplo, es responsable del tratamiento de tus datos personales.", // [DATO] ejemplo
      "Usamos tus datos para agendar citas, dar seguimiento clínico y responder tus mensajes.", // [DATO] ejemplo
      "Recabamos tu nombre y tu teléfono y, cuando tu atención lo requiere, datos sensibles de salud. Solo los consulta el personal que te atiende.", // [DATO] ejemplo
      "Para ejercer tus derechos ARCO o revocar tu consentimiento, escríbenos a hola@nacar.example.", // [DATO] ejemplo
    ],
    back: "Volver al inicio",
  },

  mobileBar: { label: "Agendar por WhatsApp" },
};

export default site;
export type Site = typeof site;
