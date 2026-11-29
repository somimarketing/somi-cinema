/**
 * CONFIGURACIÓN ÚNICA DEL SITIO · Plantilla "Agente IA" (Somi XL · Sitios)
 *
 * Todo el texto, imágenes, colores, tipografías, enlaces y el guion del chat viven aquí.
 * Lo marcado como [DATO] debe reemplazarse con información real y verificable del cliente.
 * Nunca publiques precios, cifras, clientes, integraciones o testimonios que no estén confirmados.
 * En la vista de muestra cada [DATO] lleva un valor de ejemplo ficticio, marcado "// [DATO] ejemplo".
 *
 * Énfasis tipográfico dentro de los textos:
 *   *texto*   → itálica con serifa (acento editorial)
 *   **texto** → color de señal
 */

type Photo = { src: string; alt: string; width: number; height: number; credit: string };
// En la vista estática de Somi el sitio vive bajo un subdirectorio; en tu sitio queda vacío.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const photo = (file: string, alt: string, width: number, height: number, credit: string): Photo => ({
  src: `${base}/images/${file}`, alt, width, height, credit,
});

export type ChatLine = { from: "cliente" | "agente"; text: string; time: string };

const images = {
  restaurante: photo("restaurante.webp", "Restaurante con mesas de madera y lámparas colgantes encendidas de noche", 1067, 1600, "Basith Nazeer en Pexels · pexels.com/photo/15639926"),
  clinica: photo("clinica.webp", "Paciente agendando una cita en la recepción de una clínica dental", 1600, 1068, "Pavel Danilyuk en Pexels · pexels.com/photo/6809668"),
  inmobiliaria: photo("inmobiliaria.webp", "Casa moderna con las luces encendidas al anochecer", 1600, 1067, "Littlehampton Bricks en Pexels · pexels.com/photo/4626268"),
  tienda: photo("tienda.webp", "Fachada de una tienda iluminada de noche", 1067, 1600, "小和尚 温柔的 en Pexels · pexels.com/photo/29153545"),
  hotel: photo("hotel.webp", "Recepción de hotel con mostrador de mosaico y lámparas", 1200, 1600, "Warren Yip en Pexels · pexels.com/photo/32021876"),
};

const site = {
  brand: {
    // Nombre del producto o de la agencia que vende el agente.
    name: "Velador", // [DATO] ejemplo: marca inventada para la vista
    tagline: "Agente de IA para WhatsApp y llamadas",
    description:
      "Un agente de IA que atiende WhatsApp y llamadas en nombre de tu negocio, a cualquier hora: responde dudas, agenda citas y toma pedidos.",
    url: "https://velador.example", // [DATO] ejemplo
    email: "hola@velador.example", // [DATO] ejemplo
    // Enlace directo para probar el agente, ej. https://wa.me/52XXXXXXXXXX?text=Hola
    whatsappDemo: "https://wa.me/?text=Hola", // [DATO] ejemplo: abre WhatsApp sin destinatario
    // Enlace para agendar llamada de venta (Calendly, Cal.com, formulario, etc.)
    booking: "#contacto",
    instagram: "#", // [DATO] ejemplo: enlace a Instagram
    privacy: "#aviso-de-privacidad",
    legal: "Velador, marca de ejemplo", // [DATO] ejemplo: razón social
  },

  theme: {
    colors: {
      night: "#0B0B0A", // fondo principal oscuro
      carbon: "#151513", // superficies sobre el fondo oscuro
      bone: "#ECE8DE", // texto sobre oscuro
      paper: "#F3F0E8", // fondo de secciones claras
      ink: "#121211", // texto sobre claro
      muted: "#8A867C", // texto secundario
      signal: "#FF5A1F", // acento único: la señal del agente
      ember: "#B8320E", // sombra del acento (orbe)
      live: "#8FD694", // punto de "en línea"
    },
    fonts: {
      // Kit de Adobe Fonts. Si el dominio no está autorizado en el kit, entran los respaldos gratuitos (next/font).
      adobeKitCss: "https://use.typekit.net/yxy1zur.css",
      display: '"neue-haas-grotesk-display"',
      text: '"neue-haas-grotesk-text"',
      serif: '"bookmania"',
    },
  },

  nav: {
    links: [
      { label: "Casos", href: "#casos" },
      { label: "Voz", href: "#voz" },
      { label: "Cómo funciona", href: "#como-funciona" },
      { label: "Planes", href: "#planes" },
      { label: "Preguntas", href: "#preguntas" },
    ],
    primary: { label: "Agendar demo", href: "#contacto" },
  },

  hero: {
    status: "En línea",
    // {hora} se reemplaza por la hora local de quien visita el sitio.
    clock: "Son las {hora} y tu agente sigue contestando.",
    title: "Tu negocio contesta a las *3 a.m.*",
    lead:
      "Un agente de IA que atiende tu WhatsApp y tu teléfono con la información de tu negocio. Responde dudas, agenda citas y toma pedidos mientras tú duermes.",
    primary: { label: "Probarlo en WhatsApp", href: "WHATSAPP" }, // "WHATSAPP" usa brand.whatsappDemo
    secondary: { label: "Ver cómo funciona", href: "#como-funciona" },
    channels: ["WhatsApp", "Llamadas", "Instagram", "Tu sitio web"],
    chat: {
      contact: "Tu negocio",
      typing: "escribiendo…",
      online: "en línea",
      placeholder: "Mensaje",
      // Guiones de demostración. Son ilustrativos: ajústalos al giro del cliente.
      scenarios: [
        {
          label: "Reservas",
          lines: [
            { from: "cliente", text: "Hola, ¿tienen mesa para 4 mañana a las 9?", time: "03:07" },
            { from: "agente", text: "¡Hola! Sí. Tengo mesa a las 9:00 en terraza o a las 9:30 adentro. ¿Cuál prefieres?", time: "03:07" },
            { from: "cliente", text: "Terraza porfa", time: "03:08" },
            { from: "agente", text: "Listo, mesa para 4 mañana a las 9:00 en terraza. ¿A nombre de quién la dejo?", time: "03:08" },
            { from: "cliente", text: "Mariana", time: "03:08" },
            { from: "agente", text: "Reservado, Mariana. Te mando un recordatorio una hora antes.", time: "03:08" },
          ] as ChatLine[],
        },
        {
          label: "Citas",
          lines: [
            { from: "cliente", text: "Buenas noches, ¿atienden el sábado? Me duele una muela", time: "23:41" },
            { from: "agente", text: "Lamento la molestia. El sábado tengo espacio a las 10:00 y a las 12:30. ¿Te aparto alguno?", time: "23:41" },
            { from: "cliente", text: "10 está bien", time: "23:42" },
            { from: "agente", text: "Hecho: sábado 10:00. ¿Me compartes tu nombre completo para el expediente?", time: "23:42" },
          ] as ChatLine[],
        },
        {
          label: "Pedidos",
          lines: [
            { from: "cliente", text: "¿Ya salió mi pedido? Lo hice ayer", time: "06:15" },
            { from: "agente", text: "Déjame revisar. Tu pedido ya está en camino y llega hoy por la tarde.", time: "06:15" },
            { from: "cliente", text: "Perfecto, gracias!", time: "06:16" },
            { from: "agente", text: "Con gusto. Si necesitas cambiar la dirección, aquí mismo lo resolvemos.", time: "06:16" },
          ] as ChatLine[],
        },
      ],
    },
  },

  manifesto: {
    label: "El problema",
    text:
      "Cada mensaje que nadie contesta es un cliente que le escribe a otro. Tu agente responde al momento, de día, de noche, en domingo y en quincena, con el tono de tu negocio.",
  },

  cases: {
    label: "Casos de uso",
    title: "Un agente para *cualquier* mostrador.",
    lead: "Lo entrenamos con tu menú, tus precios, tus horarios y tus políticas. Habla como tú y sabe lo que tú sabes.",
    items: [
      {
        name: "Restaurantes",
        does: "Reservas, cambios de mesa, menú del día y pedidos para llevar.",
        image: images.restaurante,
        chat: [
          { from: "cliente", text: "¿Tienen opciones sin gluten?", time: "21:12" },
          { from: "agente", text: "Sí, te comparto las opciones del menú marcadas sin gluten. ¿Quieres reservar?", time: "21:12" },
        ] as ChatLine[],
      },
      {
        name: "Clínicas y consultorios",
        does: "Agenda, confirma y reagenda citas. Envía indicaciones antes de la consulta.",
        image: images.clinica,
        chat: [
          { from: "cliente", text: "Necesito mover mi cita del jueves", time: "07:30" },
          { from: "agente", text: "Claro. Tengo viernes 11:00 o lunes 16:00. ¿Cuál te acomoda?", time: "07:30" },
        ] as ChatLine[],
      },
      {
        name: "Inmobiliarias",
        does: "Califica prospectos, comparte fichas y agenda visitas con el asesor.",
        image: images.inmobiliaria,
        chat: [
          { from: "cliente", text: "Me interesa la casa que publicaron, ¿sigue disponible?", time: "22:04" },
          { from: "agente", text: "Sí. ¿Buscas para comprar o rentar, y en qué fechas podrías visitarla?", time: "22:04" },
        ] as ChatLine[],
      },
      {
        name: "Tiendas",
        does: "Estatus de pedidos, tallas, existencias y cambios sin hacer esperar.",
        image: images.tienda,
        chat: [
          { from: "cliente", text: "¿Tienen esta en talla mediana?", time: "00:18" },
          { from: "agente", text: "Déjame revisar existencias y te confirmo en un momento.", time: "00:18" },
        ] as ChatLine[],
      },
      {
        name: "Hoteles",
        does: "Disponibilidad, check-in, recomendaciones y peticiones de huéspedes.",
        image: images.hotel,
        chat: [
          { from: "cliente", text: "¿A qué hora es el check-in?", time: "02:47" },
          { from: "agente", text: "El check-in es a partir de las 15:00. ¿Te ayudo con algo para tu llegada?", time: "02:47" }, // [DATO] ejemplo
        ] as ChatLine[],
      },
    ],
  },

  voice: {
    label: "Voz",
    title: "También contesta *el teléfono.*",
    lead: "Una voz natural que atiende llamadas, resuelve lo de siempre y pasa la llamada a una persona cuando hace falta.",
    // Transcripción de demostración (ilustrativa).
    transcript: [
      { from: "cliente", text: "Hola, quería saber si hoy abren hasta tarde." },
      { from: "agente", text: "Hola, gracias por llamar. Hoy cerramos a las 11 de la noche. ¿Te gustaría apartar una mesa?" }, // [DATO] ejemplo
      { from: "cliente", text: "Sí, para dos a las ocho." },
      { from: "agente", text: "Perfecto, quedó para dos a las ocho. Te llega la confirmación por WhatsApp." },
    ] as { from: "cliente" | "agente"; text: string }[],
    points: [
      { title: "Español de México", text: "Entiende modismos y responde con el tono de tu marca." },
      { title: "Pasa la llamada", text: "Si el caso lo requiere, transfiere a tu equipo con el contexto." },
      { title: "Resumen de cada llamada", text: "Recibes quién llamó, qué pidió y qué se resolvió." },
    ],
    callerLabel: "Cliente",
    agentLabel: "Agente",
  },

  steps: {
    label: "Cómo funciona",
    title: "De tu forma de trabajar a un agente en línea.",
    items: [
      { title: "Nos cuentas cómo trabajas", text: "Una llamada para entender tu negocio, tus clientes y las preguntas que más se repiten." },
      { title: "Lo entrenamos con tu información", text: "Menú, precios, horarios, políticas y tono. Nada que tú no hayas aprobado." },
      { title: "Lo conectamos a tus canales", text: "WhatsApp, teléfono, redes y las herramientas que ya usas para agendar o vender." },
      { title: "Lo revisas y mejora contigo", text: "Ves cada conversación desde un panel y ajustamos sus respuestas con el tiempo." },
    ],
    note: "Tiempo estimado de puesta en marcha: de 7 a 10 días hábiles", // [DATO] ejemplo
  },

  integrations: {
    label: "Integraciones",
    title: "Se conecta a lo que *ya usas.*",
    // Confirma con el cliente qué integraciones aplican y elimina las que no.
    lead: "¿Usas otra herramienta? La revisamos contigo antes de empezar.",
    // Nombres de canales y herramientas. Edita la lista según lo que realmente se conecte.
    items: ["WhatsApp Business", "Llamadas", "Instagram", "Messenger", "Google Calendar", "Google Sheets", "CRM", "Pagos", "Correo", "Tu sitio web"],
    center: "Agente",
  },

  plans: {
    label: "Planes",
    title: "Elige cuánto quieres que *atienda.*",
    lead: "Todos los planes incluyen configuración inicial y entrenamiento con tu información.",
    currency: "MXN",
    period: "/mes",
    items: [
      {
        name: "Esencial",
        price: "1,490", // [DATO] ejemplo
        for: "Para negocios que quieren dejar de perder mensajes.",
        features: ["1 canal: WhatsApp", "500 conversaciones al mes", "Respuestas con tu información", "Panel de conversaciones"], // [DATO] ejemplo
        cta: "Empezar",
        featured: false,
      },
      {
        name: "Profesional",
        price: "2,990", // [DATO] ejemplo
        for: "Para equipos que agendan, venden y dan seguimiento.",
        features: ["WhatsApp e Instagram", "1,500 conversaciones al mes", "Agenda conectada a tu calendario", "Recordatorios automáticos", "Reporte mensual"], // [DATO] ejemplo
        cta: "Agendar demo",
        featured: true,
        badge: "Recomendado",
      },
      {
        name: "Voz",
        price: "5,490", // [DATO] ejemplo
        for: "Para negocios donde el teléfono no deja de sonar.",
        features: ["Todo lo de Profesional", "Agente de voz para llamadas", "300 minutos al mes", "Transferencia a tu equipo"], // [DATO] ejemplo
        cta: "Hablar con ventas",
        featured: false,
      },
    ],
    footnote: "Precios de ejemplo, más IVA. Sin plazo forzoso y sin costo de configuración.", // [DATO] ejemplo: impuestos, plazo mínimo y configuración
  },

  faq: {
    label: "Preguntas",
    title: "Lo que todos *preguntan.*",
    contact: "¿Otra duda? Escríbenos y te contesta una persona.",
    items: [
      { q: "¿Se nota que es un robot?", a: "Habla con el tono que definas para tu negocio y en español natural. Si alguien pregunta, puede decir con claridad que es un asistente virtual." },
      { q: "¿Qué pasa si no sabe la respuesta?", a: "No inventa. Toma los datos del cliente y te avisa para que una persona dé seguimiento." },
      { q: "¿Tengo que cambiar mi número de WhatsApp?", a: "Puedes conservar el número de tu negocio. Antes de conectarlo te explicamos los requisitos de WhatsApp Business; si prefieres, usamos uno nuevo." }, // [DATO] ejemplo
      { q: "¿Cuánto tarda en estar listo?", a: "Entre 7 y 10 días hábiles desde la primera llamada, según cuántos canales conectemos." }, // [DATO] ejemplo
      { q: "¿Puedo ver lo que contesta?", a: "Sí. Todas las conversaciones quedan en un panel donde puedes revisarlas y pedir ajustes." },
      { q: "¿Cómo se protegen mis datos y los de mis clientes?", a: "La información se guarda en servidores con acceso restringido y solo se usa para atender a tus clientes. Puedes pedir que la borremos cuando quieras; los detalles están en el aviso de privacidad." }, // [DATO] ejemplo
      { q: "¿Hay plazo forzoso?", a: "No. Los planes son mes a mes y puedes cancelar avisando con 30 días de anticipación." }, // [DATO] ejemplo
    ],
  },

  cta: {
    title: "Que nadie se quede *esperando.*",
    lead: "Agenda una demo y prueba el agente con preguntas reales de tu negocio.",
    primary: { label: "Agendar demo", href: "BOOKING" }, // "BOOKING" usa brand.booking
    secondary: { label: "Probarlo en WhatsApp", href: "WHATSAPP" },
  },

  footer: {
    note: "Hecho con Somi XL",
    links: [
      { label: "Instagram", href: "INSTAGRAM" },
      { label: "Aviso de privacidad", href: "PRIVACY" },
    ],
  },

  images,
  ogImage: "/images/restaurante.webp",
};

export default site;

/** Resuelve los atajos de enlaces del config. */
export function href(h: string) {
  if (h === "WHATSAPP") return site.brand.whatsappDemo;
  if (h === "BOOKING") return site.brand.booking;
  if (h === "INSTAGRAM") return site.brand.instagram;
  if (h === "PRIVACY") return site.brand.privacy;
  return h;
}
