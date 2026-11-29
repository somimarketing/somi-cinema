import type { Data } from "@puckeditor/core";

/**
 * Plantilla de muestra: Duna Café (negocio ficticio).
 * Una plantilla es solo datos: el mismo JSON que guarda el editor.
 */
export const dunaTemplate: Data = {
  root: {
    props: {
      titulo: "Duna Café · Café de especialidad",
      paleta: "arena",
      tipografia: "editorial",
      esquinas: "suave",
    },
  } as Data["root"],
  content: [
    {
      type: "Navegacion",
      props: {
        id: "Navegacion-duna",
        marca: "Duna Café",
        enlaces: [
          { texto: "Menú", destino: "#menu" },
          { texto: "Nosotros", destino: "#nosotros" },
          { texto: "Visítanos", destino: "#ubicacion" },
        ],
        boton: { texto: "Pedir por WhatsApp", destino: "#pedir" },
        fija: "si",
      },
    },
    {
      type: "Portada",
      props: {
        id: "Portada-duna",
        etiqueta: "Café de especialidad tostado en casa",
        titulo: "El café que te hace llegar temprano.",
        subtitulo:
          "Granos de Chiapas y Veracruz tostados cada semana, pan horneado al amanecer y una mesa junto a la ventana esperándote.",
        botonPrincipal: { texto: "Ver el menú", destino: "#menu" },
        botonSecundario: { texto: "Cómo llegar", destino: "#ubicacion" },
        imagen: "/plantillas/duna/portada.webp",
        textoAlternativo: "Manos de un barista sirviendo leche vaporizada en una taza de barro sobre la barra",
        disposicion: "dividida",
      },
    },
    {
      type: "Historia",
      props: {
        id: "Historia-duna",
        ancla: "nosotros",
        etiqueta: "Nuestra historia",
        titulo: "Empezó con una cafetera y una mesa prestada.",
        texto:
          "Hoy tostamos en lotes pequeños para que cada taza sepa a recién hecho. Si lo pruebas una vez, entiendes por qué la gente vuelve.",
        enlace: { texto: "Conoce nuestro café", destino: "#menu" },
        imagen: "/plantillas/duna/historia.webp",
        textoAlternativo:
          "Granos de café recién tostados cayendo en una charola de metal, junto a bolsas de papel.",
        lado: "izquierda",
      },
    },
    {
      type: "Servicios",
      props: {
        id: "Servicios-duna",
        ancla: "servicios",
        etiqueta: "Lo que encuentras aquí",
        titulo: "Tres razones para quedarte un rato más.",
        descripcion: "",
        items: [
          {
            titulo: "Café de especialidad",
            descripcion: "Espresso, filtrados y cold brew con granos de origen mexicano.",
          },
          {
            titulo: "Panadería de la casa",
            descripcion: "Conchas, croissants y pan de masa madre recién salidos del horno.",
          },
          {
            titulo: "Para llevar a casa",
            descripcion: "Café en grano o molido al momento, en bolsas de 250 g y 1 kg.",
          },
        ],
        columnas: "3",
        estilo: "lineas",
      },
    },
    {
      type: "ListaPrecios",
      props: {
        id: "ListaPrecios-duna",
        ancla: "menu",
        etiqueta: "Menú",
        titulo: "Los favoritos de la casa.",
        descripcion: "",
        items: [
          { nombre: "Espresso", descripcion: "Doble, intenso, con notas a cacao.", precio: "$45", destacado: "no" },
          { nombre: "Capuchino", descripcion: "Espuma fina y leche a la temperatura justa.", precio: "$65", destacado: "si" },
          { nombre: "Cold brew", descripcion: "Infusión en frío de 18 horas.", precio: "$70", destacado: "no" },
          { nombre: "Latte de cajeta", descripcion: "Nuestra receta, solo aquí.", precio: "$75", destacado: "si" },
          { nombre: "Concha de vainilla", descripcion: "Horneada esta mañana.", precio: "$35", destacado: "no" },
          { nombre: "Croissant", descripcion: "Masa laminada a mano con mantequilla.", precio: "$48", destacado: "no" },
        ],
        textoDestacado: "Favorito",
        nota: "Precios en pesos mexicanos. Leche vegetal sin costo extra.",
      },
    },
    {
      type: "Galeria",
      props: {
        id: "Galeria-duna",
        ancla: "galeria",
        etiqueta: "El lugar",
        titulo: "Un rincón para quedarte.",
        imagenes: [
          { imagen: "/plantillas/duna/la-barra.webp", pie: "La barra" },
          { imagen: "/plantillas/duna/tostado-de-la-semana.webp", pie: "Tostado de la semana" },
          { imagen: "/plantillas/duna/pan-del-dia.webp", pie: "Pan del día" },
          { imagen: "/plantillas/duna/mesa-junto-a-la-ventana.webp", pie: "Mesa junto a la ventana" },
        ],
        disposicion: "mosaico",
      },
    },
    {
      type: "PreguntasFrecuentes",
      props: {
        id: "PreguntasFrecuentes-duna",
        ancla: "preguntas",
        etiqueta: "Preguntas frecuentes",
        titulo: "Antes de que preguntes.",
        items: [
          {
            pregunta: "¿Tienen opciones sin lactosa?",
            respuesta: "Sí. Leche de avena, almendra y deslactosada sin costo extra.",
          },
          {
            pregunta: "¿Puedo pedir para recoger?",
            respuesta: "Claro. Mándanos tu pedido por WhatsApp y lo tenemos listo en 10 minutos.",
          },
          {
            pregunta: "¿Venden café en grano?",
            respuesta: "Sí, en bolsas de 250 g y 1 kg. Lo molemos al momento si lo prefieres.",
          },
          {
            pregunta: "¿Se puede trabajar ahí?",
            respuesta: "Sí. Hay wifi gratis y enchufes en la barra larga.",
          },
        ],
      },
    },
    {
      type: "WhatsApp",
      props: {
        id: "WhatsApp-duna",
        ancla: "pedir",
        titulo: "Tu café listo antes de que llegues.",
        texto: "Haz tu pedido por WhatsApp y pasa directo por él. Sin filas.",
        botonTexto: "Pedir por WhatsApp",
        telefono: "",
        mensaje: "Hola, quiero hacer un pedido para recoger.",
        fondo: "principal",
      },
    },
    {
      type: "Ubicacion",
      props: {
        id: "Ubicacion-duna",
        ancla: "ubicacion",
        etiqueta: "Visítanos",
        titulo: "Aquí te esperamos.",
        direccion: "Av. del Mar 120, Col. Centro\nTu ciudad",
        horarios: [
          { dias: "Lunes a viernes", horas: "6:30 a 20:00" },
          { dias: "Sábado y domingo", horas: "7:30 a 21:00" },
        ],
        telefono: "",
        mapa: "no",
        busquedaMapa: "",
        imagen: "",
      },
    },
    {
      type: "PiePagina",
      props: {
        id: "PiePagina-duna",
        marca: "Duna Café",
        texto: "Café de especialidad tostado en casa.",
        enlaces: [
          { texto: "Menú", destino: "#menu" },
          { texto: "Nosotros", destino: "#nosotros" },
          { texto: "Visítanos", destino: "#ubicacion" },
        ],
        redes: [
          { red: "Instagram", enlace: "#" },
          { red: "Facebook", enlace: "#" },
        ],
        legal: "© 2026 Duna Café. Todos los derechos reservados.",
      },
    },
  ],
};

export const templates = [
  {
    slug: "duna",
    nombre: "Duna Café",
    giro: "Cafetería y panadería",
    data: dunaTemplate,
  },
];
