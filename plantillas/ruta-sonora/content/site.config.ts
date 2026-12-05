/**
 * site.config.ts · Plantilla "Ruta Sonora" (road trip / guía de viaje)
 * ---------------------------------------------------------------
 * Todo el contenido del sitio vive aquí: textos, paradas, coordenadas,
 * tramos, imágenes, colores, tipografías y enlaces.
 * Para adaptarla a una oficina de turismo, operador o marca de viaje,
 * edita solo este archivo. Busca "[DATO]" para cada dato pendiente.
 * En la vista de muestra cada [DATO] visible lleva un valor de ejemplo,
 * marcado con el comentario "// [DATO] ejemplo". Todo es ficticio:
 * cámbialo por los datos del cliente.
 *
 * Distancias y tiempos: verificados con OSRM (OpenStreetMap) y al
 * menos una fuente pública más. Son aprox.,
 * sin tráfico ni paradas.
 *
 * Mapa: el contorno y el trazo viven en content/sonora-map.json
 * (Natural Earth + OSRM). Para otra ruta, regenera ese archivo con
 * los scripts de scripts/geo/.
 *
 * Imágenes: Pexels (licencia libre, crédito en "credit"). Varias son
 * genéricas a propósito y su texto alternativo no dice un lugar que
 * no son. Cámbialas por fotos propias del cliente en cuanto existan.
 *
 * Revisión de fotos que no son de Sonora (4 dic 2026):
 * - carretera-aerea.webp (Baja California Sur) sigue como hero e imagen
 *   para compartir: ninguna foto de Sonora de esta carpeta muestra
 *   carretera, y las horizontales ya se usan en otra parte de la página.
 *   El hero lleva la nota "Imagen ilustrativa" (hero.photoNote) para
 *   que no se lea como un lugar de Sonora. Su alt no nombra lugar.
 * - sahuaros-dorado y sahuaro-luna (Arizona), lancha-bruma, barcos-puerto
 *   y via-lactea (genéricas): sus textos alternativos y pies de foto no
 *   nombran ningún lugar concreto de Sonora; "desierto sonorense" se
 *   refiere al desierto en general, que cruza los dos países. Sin cambios.
 *
 * Títulos: *palabra* se muestra en Bookmania itálica, \n hace salto.
 * ---------------------------------------------------------------
 */

// En la vista estática (SOMI_VISTA=1) el sitio vive bajo /plantillas/ruta-sonora/.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Enlace a otra página de este sitio ("/aviso-de-privacidad/") con la base de la vista; una URL externa queda igual.
 *  Son enlaces normales, no de Next: la portada arranca con su loader y su scroll desde cero. */
export const pageUrl = (path: string) => (path.startsWith("/") ? `${base}${path}` : path);

export type SiteImage = { src: string; alt: string; width: number; height: number; credit: string };

const photo = (file: string, alt: string, width: number, height: number, credit: string): SiteImage => ({
  src: `${base}/images/${file}`,
  alt,
  width,
  height,
  credit,
});

export const images = {
  carretera: photo("carretera-aerea.webp", "Carretera recta que cruza un matorral desértico, vista desde arriba", 1600, 1198, "Josh Withers en Pexels · pexels.com/photo/15975072 (tomada en Baja California Sur)"),
  hermosilloAtardecer: photo("hermosillo-atardecer.webp", "Hermosillo al atardecer con los cerros detrás de la ciudad", 1200, 1600, "Juan Jose Sanchez Macias en Pexels · pexels.com/photo/4086164"),
  hermosilloMercado: photo("hermosillo-mercado.webp", "Fachada del Mercado Municipal de Hermosillo con esculturas de bronce al frente", 1600, 1067, "SoyDContenido en Pexels · pexels.com/photo/23878875"),
  fogon: photo("fogon-sonora.webp", "Cebollas y chiles asándose sobre el fuego en Hermosillo", 1600, 1200, "Vero Andrade en Pexels · pexels.com/photo/37314942"),
  kinoAtardecer: photo("kino-atardecer.webp", "Palmeras y aves en vuelo contra el cielo naranja de Bahía de Kino", 1067, 1600, "Vero Andrade en Pexels · pexels.com/photo/13028562"),
  kinoLancha: photo("kino-lancha.webp", "Niños jugando en una lancha de madera sobre agua verde en Bahía de Kino", 1067, 1600, "Jules Clark en Pexels · pexels.com/photo/32085828"),
  sanCarlosPlaya: photo("san-carlos-algodones.webp", "Playa de San Carlos al atardecer con el cerro Tetakawi encendido en rojo", 1600, 1004, "Oscar Dominguez en Pexels · pexels.com/photo/13118609"),
  sanCarlosRocas: photo("san-carlos-rocas.webp", "Costa rocosa de San Carlos con agua transparente, vista aérea", 1200, 1600, "Lu Pareyón en Pexels · pexels.com/photo/12136952"),
  sanCarlosMarina: photo("san-carlos-marina.webp", "Marina de San Carlos con yates y palmeras al atardecer", 1600, 1067, "Jules Clark en Pexels · pexels.com/photo/32085834"),
  kayak: photo("kayak-sonora.webp", "Proa de un kayak amarillo sobre el mar de Sonora con cerros al fondo", 1600, 1067, "Ramses Galaz en Pexels · pexels.com/photo/12259290"),
  barcosPuerto: photo("barcos-puerto.webp", "Barcos pesqueros de casco azul atracados en un puerto mexicano al amanecer", 1600, 1067, "Alexander Moam en Pexels · pexels.com/photo/33790041 (foto genérica)"),
  lanchaBruma: photo("lancha-bruma.webp", "Barco pesquero entre la bruma de la mañana", 1600, 1065, "Ellie Burgin en Pexels · pexels.com/photo/23856838 (foto genérica)"),
  alamosCallejon: photo("alamos-callejon.webp", "Callejón de Álamos con la torre de la parroquia y la sierra al fondo", 1067, 1600, "Gerzon Piñata en Pexels · pexels.com/photo/9634890"),
  alamosCupula: photo("alamos-cupula.webp", "Cúpula blanca con una cruz de hierro contra el cielo de Álamos", 1368, 1600, "Aidin Olaje en Pexels · pexels.com/photo/14132926"),
  sahuaros: photo("sahuaros-dorado.webp", "Sahuaros bajo un cielo dorado en el desierto sonorense", 1600, 1066, "Nate Hovee en Pexels · pexels.com/photo/4656946 (tomada en Arizona)"),
  sahuaroLuna: photo("sahuaro-luna.webp", "Sahuaro con la luna saliendo en un cielo rosa", 1200, 1600, "Patrick Boyer en Pexels · pexels.com/photo/3876958 (tomada en Arizona)"),
  viaLactea: photo("via-lactea.webp", "Vía Láctea sobre siluetas de cactus en el desierto", 1600, 1066, "Jul L. G. en Pexels · pexels.com/photo/38674439 (foto genérica)"),
} satisfies Record<string, SiteImage>;

export type Leg = { from: string; to: string; km: string; time: string; road: string };
export type Signature =
  | { kind: "horizontal"; label: string; statement: string; image: SiteImage; mapCaption: string }
  | { kind: "sunset"; label: string; line: string; image: SiteImage }
  | { kind: "clock"; label: string; from: string; to: string; moments: string[]; image: SiteImage }
  | { kind: "arcade"; label: string; line: string; image: SiteImage };

export type Stop = {
  id: string;
  index: string;
  name: string;
  region: string;
  coords: string; // texto visible
  mapPoint: MapPoint;
  /** Lado de la etiqueta en el mapa, para que no choquen paradas cercanas */
  labelSide?: "left" | "right";
  kicker: string;
  title: string;
  lede: string;
  body: string;
  hero: SiteImage;
  gallery: SiteImage[];
  musts: { title: string; text: string }[];
  detour?: { title: string; text: string; distance: string };
  quote?: string;
  /** Momento propio del capítulo (ver components/signatures.tsx) */
  signature?: Signature;
  /** Tramo para llegar a la siguiente parada (o undefined en la última) */
  next?: Leg;
};

/** Claves de los puntos en content/sonora-map.json */
type MapPoint = "hermosillo" | "kino" | "sancarlos" | "guaymas" | "alamos";

export const site = {
  meta: {
    title: "Ruta Sonora · Del desierto al mar de Cortés",
    description: "Un road trip por Sonora en cinco paradas: Hermosillo, Bahía de Kino, San Carlos, Guaymas y Álamos. Mapa, tramos e itinerarios.",
    locale: "es_MX",
    url: "https://rutasonora.example", // [DATO] ejemplo
  },

  brand: {
    // "Ruta Sonora" funciona como nombre de campaña. Cambia operator por la marca real.
    name: "Ruta Sonora",
    operator: "Viajes Caliche, operador de ejemplo", // [DATO] ejemplo: nombre de la oficina de turismo u operador
    whatsapp: "", // [DATO] número en formato 5216620000000. Vacío = el botón usa el correo.
    email: "hola@rutasonora.example", // [DATO] ejemplo
    instagram: "rutasonora.ejemplo", // [DATO] ejemplo. Si lleva "ejemplo" se muestra como texto, sin enlace.
    privacyUrl: "/aviso-de-privacidad/", // Página propia (app/aviso-de-privacidad); su texto vive en privacy, abajo. Puede ser una URL externa.
  },

  colors: {
    caliche: "#EEE6D7", // fondo claro, papel de mapa
    calicheDeep: "#E2D6C0",
    ink: "#17130F", // noche del desierto
    inkSoft: "#231D17",
    ocotillo: "#C8482A", // la línea de la ruta
    cortes: "#1E4A52", // el mar
    cortesDeep: "#0F2C31",
    dune: "#B99B72",
  },

  fonts: {
    // Kit de Adobe Fonts yxy1zur. Respaldo libre: Inter + Libre Caslon (Google Fonts).
    stylesheets: [
      "https://use.typekit.net/yxy1zur.css",
      "https://fonts.googleapis.com/css2?family=Inter:wght@300..700&family=Libre+Caslon+Text:ital,wght@0,400;1,400&display=swap",
    ],
    display: '"neue-haas-grotesk-display", "Inter", "Helvetica Neue", Arial, sans-serif',
    text: '"neue-haas-grotesk-text", "Inter", "Helvetica Neue", Arial, sans-serif',
    serif: '"bookmania", "Libre Caslon Text", Georgia, serif',
  },

  nav: {
    links: [
      { label: "Mapa", href: "#mapa" },
      { label: "Paradas", href: "#paradas" },
      { label: "Itinerarios", href: "#itinerarios" },
      { label: "Antes de salir", href: "#antes" },
    ],
    cta: { label: "Planea tu ruta", href: "#planea" },
  },

  loader: {
    label: "Trazando la ruta",
    unit: "km",
    total: 570, // aprox. ver reference/NOTES.md
  },

  hero: {
    image: images.carretera,
    // La foto es de Baja California Sur: la nota evita que se lea como un lugar de Sonora.
    // Con una foto propia de Sonora, borra la nota (photoNote: "").
    photoNote: "Imagen ilustrativa",
    eyebrow: "Road trip · Sonora, México",
    title: "Ruta\nSonora",
    lede: "Del desierto al mar de Cortés y de ahí a la sierra. Cinco paradas, una sola carretera que cambia de color cada pocas horas.",
    scroll: "Arranca",
  },

  intro: {
    text: "Sonora se entiende manejando. Sales de la capital entre cerros pelones, el mar aparece de golpe en Kino, el Tetakawi se pone rojo en San Carlos, el puerto huele a camarón en Guaymas y el viaje termina entre portales y cantera en Álamos.",
  },

  stats: [
    { value: "570", unit: "km aprox.", label: "de carretera en toda la ruta" },
    { value: "5", unit: "paradas", label: "de la capital a la sierra" },
    { value: "2", unit: "Pueblos Mágicos", label: "San Carlos y Álamos" },
    { value: "8 a 9", unit: "h aprox.", label: "de manejo, sin contar paradas" },
  ],

  map: {
    eyebrow: "El mapa",
    title: "Una línea\n*que se ensucia de polvo*",
    caption: "Distancias y tiempos aprox. por carretera, sin tráfico ni paradas. Fuente: OSRM con datos de OpenStreetMap, contrastado con guías públicas.",
    attribution: "Contorno: Natural Earth (dominio público). Trazo: © colaboradores de OpenStreetMap.",
    start: "Salida",
  },

  legs: [
    { from: "Hermosillo", to: "Bahía de Kino", km: "107 km aprox.", time: "1 h 40 min aprox.", road: "Carretera estatal 100, hacia el poniente" },
    { from: "Bahía de Kino", to: "San Carlos", km: "190 km aprox.", time: "3 h aprox.", road: "Por la costa de Hermosillo hasta la federal 15" },
    { from: "San Carlos", to: "Guaymas", km: "20 km aprox.", time: "25 min aprox.", road: "Bulevar costero" },
    { from: "Guaymas", to: "Álamos", km: "250 km aprox.", time: "3 h 15 min aprox.", road: "Federal 15 al sur y desvío a la sierra por Navojoa" },
  ] satisfies Leg[],

  legsTotal: { km: "570 km aprox.", time: "8 a 9 h de manejo aprox." },
  legsExtra: { label: "Atajo si vienes del norte y vas directo al mar: Hermosillo → San Carlos", km: "135 km aprox.", time: "1 h 45 min aprox." },

  stops: [
    {
      id: "hermosillo",
      index: "01",
      name: "Hermosillo",
      region: "La capital",
      coords: "29.07° N · 110.96° O",
      mapPoint: "hermosillo",
      kicker: "Punto de partida",
      title: "Donde el calor\n*también es una forma de bienvenida*",
      lede: "La capital de Sonora es la puerta de la ruta: aeropuerto, carretera federal 15 y carne asada de la buena para cargar energía antes de salir.",
      body: "Sube al Cerro de la Campana al caer la tarde y la ciudad entera se pinta de naranja. Abajo, la catedral frente a la Plaza Zaragoza marca el centro, y el Mercado Municipal es el lugar para probar lo que Sonora come de verdad.",
      hero: images.hermosilloAtardecer,
      gallery: [images.hermosilloMercado, images.fogon],
      musts: [
        { title: "Cerro de la Campana", text: "El mirador de la ciudad. Mejor al atardecer." },
        { title: "Catedral y Plaza Zaragoza", text: "El corazón del centro histórico." },
        { title: "Carne asada y tortillas de harina", text: "La razón de muchos viajes a Sonora." },
      ],
      detour: { title: "Coyotas en Villa de Seris", text: "El barrio donde nació el pan dulce relleno de piloncillo que se lleva de recuerdo.", distance: "Dentro de la ciudad" },
      quote: "Aquí se desayuna fuerte porque el camino es largo.",
      next: { from: "Hermosillo", to: "Bahía de Kino", km: "107 km aprox.", time: "1 h 40 min aprox.", road: "Carretera estatal 100" },
    },
    {
      id: "kino",
      index: "02",
      name: "Bahía de Kino",
      region: "El primer mar",
      coords: "28.82° N · 111.94° O",
      mapPoint: "kino",
      labelSide: "left",
      kicker: "Tramo al poniente",
      title: "El desierto\n*se acaba en el agua*",
      lede: "Un pueblo pesquero con el nombre del padre Kino, frente a la Isla Tiburón, la isla más grande de México.",
      body: "Kino Viejo es lanchas, redes y mariscos recién salidos del agua. Kino Nuevo es una franja larga de playa para ver cómo el sol se mete detrás de la isla. Es también tierra del pueblo comcáac, cuya historia se cuenta en el museo del pueblo.",
      hero: images.kinoAtardecer,
      gallery: [],
      signature: {
        kind: "horizontal",
        label: "Frente a la playa",
        statement: "La Isla Tiburón, la más grande de México, a la vista desde la arena.",
        image: images.kinoLancha,
        mapCaption: "Bahía de Kino, la Isla Tiburón y Punta Chueca sobre el mar de Cortés.",
      },
      musts: [
        { title: "Atardecer frente a la Isla Tiburón", text: "La isla se vuelve silueta cuando baja el sol." },
        { title: "Kino Viejo", text: "Lanchas pesqueras y mariscos del día." },
        { title: "Museo de los Seris", text: "La cultura comcáac contada desde Kino." },
      ],
      detour: { title: "Punta Chueca", text: "Comunidad comcáac al norte de Kino. Visítala con respeto y, de preferencia, con guía local.", distance: "25 km aprox. al norte" },
      next: { from: "Bahía de Kino", to: "San Carlos", km: "190 km aprox.", time: "3 h aprox.", road: "Costa de Hermosillo y federal 15" },
    },
    {
      id: "sancarlos",
      index: "03",
      name: "San Carlos",
      region: "El cerro rojo",
      coords: "27.96° N · 111.05° O",
      mapPoint: "sancarlos",
      labelSide: "left",
      kicker: "Pueblo Mágico",
      title: "El Tetakawi\n*se enciende a las seis*",
      lede: "Cerros volcánicos que caen al mar de Cortés, agua transparente y una marina llena de veleros. El postre de cualquier road trip por Sonora.",
      body: "El cerro Tetakawi es la firma de San Carlos y la playa Los Algodones es donde mejor se ve. Por la mañana, kayak y snorkel entre rocas. Por la tarde, el Mirador Escénico. De noche, la marina.",
      hero: images.sanCarlosMarina,
      gallery: [images.kayak, images.sanCarlosRocas],
      signature: {
        kind: "sunset",
        label: "Playa Los Algodones · al caer el sol",
        line: "Sigue bajando.\nEl cerro se pone rojo.",
        image: images.sanCarlosPlaya,
      },
      musts: [
        { title: "Mirador Escénico", text: "La vista de postal de la bahía y las islas." },
        { title: "Playa Los Algodones", text: "Dunas, agua tranquila y el Tetakawi enfrente." },
        { title: "Kayak y snorkel", text: "Caletas de agua clara para entrar remando." },
      ],
      detour: { title: "Cañón del Nacapule", text: "Un oasis de palmas escondido entre paredes de roca, a unos minutos de la bahía.", distance: "Cerca de San Carlos" }, // [DATO] ejemplo: distancia real en km
      quote: "Hay quien vino un fin de semana y se quedó a vivir.",
      next: { from: "San Carlos", to: "Guaymas", km: "20 km aprox.", time: "25 min aprox.", road: "Bulevar costero" },
    },
    {
      id: "guaymas",
      index: "04",
      name: "Guaymas",
      region: "El puerto",
      coords: "27.92° N · 110.90° O",
      mapPoint: "guaymas",
      kicker: "Heroica Guaymas",
      title: "Un puerto\n*que madruga*",
      lede: "El vecino trabajador de San Carlos: barcos, malecón y el camarón que lleva el nombre de la ciudad por todo el país.",
      body: "Camina el malecón temprano, cuando salen las embarcaciones. La Catedral de San Fernando y la Plaza de los Tres Presidentes cuentan la historia del puerto. Y antes de seguir al sur, un coctel de camarón es casi obligatorio.",
      hero: images.lanchaBruma,
      gallery: [],
      signature: {
        kind: "clock",
        label: "Una mañana en el puerto",
        from: "05:00",
        to: "07:30",
        moments: ["Todavía es de noche en el puerto.", "Las primeras luces tocan el agua.", "El malecón ya está despierto."],
        image: images.barcosPuerto,
      },
      musts: [
        { title: "Malecón", text: "Brisa, barcos y el puerto en movimiento." },
        { title: "Catedral de San Fernando", text: "Frente a la plaza principal del puerto." },
        { title: "Camarón de Guaymas", text: "En coctel, a la plancha o como venga." },
      ],
      next: { from: "Guaymas", to: "Álamos", km: "250 km aprox.", time: "3 h 15 min aprox.", road: "Federal 15 al sur, desvío por Navojoa" },
    },
    {
      id: "alamos",
      index: "05",
      name: "Álamos",
      region: "La sierra",
      coords: "27.03° N · 108.94° O",
      mapPoint: "alamos",
      kicker: "Pueblo Mágico",
      title: "La ciudad\n*de los portales*",
      lede: "Un pueblo colonial que nació con la plata, al pie de la sierra. Cantera, patios con buganvilias y calles empedradas.",
      body: "Álamos es la tierra natal de María Félix y la sede del Festival Alfonso Ortiz Tirado, que cada enero llena sus plazas de música. Piérdete entre la Parroquia de la Purísima Concepción, la Plaza de Armas y el Callejón del Beso, y sube al Mirador El Perico para ver el pueblo entero.",
      hero: images.alamosCupula,
      gallery: [],
      signature: {
        kind: "arcade",
        label: "La ciudad de los portales",
        line: "Álamos se camina\nbajo sus portales.",
        image: images.alamosCallejon,
      },
      musts: [
        { title: "Parroquia de la Purísima Concepción", text: "La torre que se ve desde cualquier calle." },
        { title: "Plaza de Armas y portales", text: "El kiosco, la cantera y la sombra." },
        { title: "Mirador El Perico", text: "El pueblo completo con la sierra detrás." },
      ],
      detour: { title: "Festival Alfonso Ortiz Tirado", text: "Música en las plazas cada enero. Reserva hospedaje con tiempo.", distance: "Cada enero, consulta las fechas del año" }, // [DATO] ejemplo: fechas reales
      quote: "Aquí el viaje se detiene, y eso es lo que buscabas.",
    },
  ] satisfies Stop[],

  window: {
    eyebrow: "Entre parada y parada",
    title: "Lo que se ve\n*desde la ventana*",
    text: "Desierto, mar y cielo. Lo que pasa entre una parada y la otra.",
    items: [
      { image: images.sahuaros, caption: "Sahuaros contra el cielo dorado" },
      { image: images.kayak, caption: "El mar aparece sin avisar" },
      { image: images.sahuaroLuna, caption: "La luna sale antes de que oscurezca" },
      { image: images.sanCarlosRocas, caption: "Caletas que solo se ven desde arriba" },
      { image: images.viaLactea, caption: "Y de noche, el cielo completo" },
    ],
  },

  itineraries: {
    eyebrow: "Itinerarios",
    title: "Arma el viaje\n*a tu ritmo*",
    note: "Sugerencias editables. Ajusta días y paradas a la temporada y a tu grupo.",
    plans: [
      {
        id: "corto",
        name: "Fin de semana",
        days: "2 días",
        summary: "Hermosillo y el primer mar.",
        steps: [
          { day: "Día 1", text: "Desayuno en Hermosillo, Cerro de la Campana y salida a Bahía de Kino para el atardecer." },
          { day: "Día 2", text: "Mariscos en Kino Viejo, museo y regreso a la capital." },
        ],
      },
      {
        id: "costa",
        name: "Costa completa",
        days: "4 días",
        summary: "Del desierto a San Carlos y Guaymas.",
        steps: [
          { day: "Día 1", text: "Hermosillo y noche en Bahía de Kino." },
          { day: "Día 2", text: "Por la costa hasta San Carlos. Atardecer en el Mirador Escénico." },
          { day: "Día 3", text: "Kayak por la mañana y tarde en Los Algodones." },
          { day: "Día 4", text: "Malecón de Guaymas, camarón y regreso." },
        ],
      },
      {
        id: "completa",
        name: "Ruta Sonora",
        days: "6 días",
        summary: "Las cinco paradas, de la capital a la sierra.",
        steps: [
          { day: "Día 1", text: "Hermosillo: centro, mercado y carne asada." },
          { day: "Día 2", text: "Bahía de Kino y atardecer frente a la Isla Tiburón." },
          { day: "Día 3", text: "Por la costa hasta San Carlos." },
          { day: "Día 4", text: "San Carlos en el agua y Guaymas de noche." },
          { day: "Día 5", text: "Al sur por la federal 15 y llegada a Álamos." },
          { day: "Día 6", text: "Álamos a pie: portales, parroquia y Mirador El Perico." },
        ],
      },
    ],
  },

  tips: {
    eyebrow: "Antes de salir",
    title: "Cuatro reglas\n*del camino*",
    items: [
      { title: "Maneja de día", text: "Los tramos largos se disfrutan con luz y se manejan mejor." },
      { title: "Tanque lleno", text: "Carga gasolina antes de cada tramo largo, sobre todo hacia Kino y Álamos." },
      { title: "Agua de sobra", text: "El desierto no perdona. Lleva más de la que crees necesitar." },
      { title: "Elige la temporada", text: "El verano en Sonora es muy caluroso. Mejor temporada recomendada: de octubre a abril." }, // [DATO] ejemplo
    ],
  },

  plan: {
    image: images.sanCarlosPlaya,
    eyebrow: "Planea tu ruta",
    title: "La carretera\n*ya está trazada*",
    text: "Cuéntanos fechas y cuántos viajan. Te armamos la ruta con hospedaje, tiempos y paradas.",
    // Frase base para WhatsApp o correo. {fechas} y {personas} se llenan con el formulario.
    message: "Hola, quiero planear la Ruta Sonora para {personas} personas, en {fechas}.",
    fields: { dates: "Fechas", datesPlaceholder: "marzo", people: "Personas", peoplePlaceholder: "2" },
    button: "Enviar mensaje",
    partners: "Hospedaje y experiencias aliadas: Casa Portales y Remo Bahía (aliados de ejemplo)", // [DATO] ejemplo
  },

  // Aviso de privacidad integral (LFPDPPP, DOF 20 de marzo de 2025, art. 15). Texto de ejemplo para un operador
  // de viajes: confírmalo con el asesor legal del cliente. Si agregas medición o publicidad, descríbelas aquí.
  privacy: {
    title: "Aviso de privacidad",
    updated: "Última actualización: 4 de diciembre de 2026", // [DATO] ejemplo
    sections: [
      {
        title: "Quién es responsable de tus datos",
        text: "Viajes Caliche, operador de ejemplo, con domicilio en [DATO: domicilio completo del responsable], es responsable del tratamiento de los datos personales que nos compartes en este sitio, por correo o por WhatsApp.", // [DATO] ejemplo
      },
      {
        title: "Qué datos usamos",
        text: "Tu nombre, tu correo o tu número de WhatsApp, las fechas en que quieres viajar, cuántas personas viajan y lo que nos escribas en tu mensaje. No te pedimos datos personales sensibles, como los de salud: no los incluyas en tu mensaje.",
      },
      {
        title: "Para qué los usamos",
        text: "Para responder tu mensaje, armar tu ruta con hospedaje, tiempos y paradas, cotizar y darte seguimiento a tu reservación. Si nos das permiso, también para enviarte novedades y promociones de viaje. Puedes negarte a esto último en cualquier momento sin que cambie el servicio.",
      },
      {
        title: "Con quién los compartimos",
        text: "Solo con el hospedaje y los prestadores de experiencias que elijas, y solo lo necesario para tu reservación: tu nombre, las fechas y cuántas personas viajan. No vendemos ni rentamos tus datos.",
      },
      {
        title: "Cómo limitar su uso o ejercer tus derechos ARCO",
        text: "Para acceder a tus datos, corregirlos, cancelarlos u oponerte a su uso, limitar su uso o revocar tu consentimiento, escribe a privacidad@rutasonora.example con tu nombre, lo que pides y un medio para responderte. Te contestamos en los plazos que marca la ley. Si crees que no atendimos tu solicitud, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno.", // [DATO] ejemplo: correo real
      },
      {
        title: "Cookies",
        text: "Este sitio no usa cookies de medición ni de publicidad. Carga sus tipografías desde Adobe Fonts y Google Fonts.",
      },
      {
        title: "Cambios a este aviso",
        text: "Si este aviso cambia, publicamos la versión nueva en esta página con su fecha.",
      },
    ],
    note: "Texto de ejemplo para la plantilla. Antes de publicar, el operador lo revisa con su asesor legal y completa sus datos reales.",
    back: "Volver al inicio",
  },

  footer: {
    closing: "Nos vemos en el camino.",
    line: "Ruta Sonora · Hermosillo, Bahía de Kino, San Carlos, Guaymas y Álamos.",
    legal: "© 2026 Viajes Caliche (razón social de ejemplo)", // [DATO] ejemplo
    credit: "Hecho con Somi XL",
  },
};

export type Site = typeof site;
