# Ruta Sonora · plantilla de road trip

Guía de viaje inmersiva por scroll: loader con la ruta, mapa de Sonora que se traza con el scroll, capítulos por parada, tramos, galería, itinerarios y CTA para planear. Sirve para una oficina de turismo, un operador o una marca de viaje. "Ruta Sonora" funciona como nombre de campaña; el operador de la vista de muestra es ficticio.

- Next.js (App Router) + Tailwind v4 + TypeScript. Motion propia con GSAP ScrollTrigger y Lenis. Sin librerías de componentes de terceros ni de pago.
- Todo el contenido está en `content/site.config.ts`. Busca `[DATO]` para los datos pendientes del cliente.
- Mapa: `content/sonora-map.json` (Natural Earth + trazo OSRM, © colaboradores de OpenStreetMap). Para otra ruta, regenera con `scripts/geo/`.

```bash
npm install
npm run dev   # http://localhost:3450
npm run build
```

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` visible de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del cliente:

- la URL del sitio (`rutasonora.example`)
- el operador ("Viajes Caliche, operador de ejemplo")
- el correo (`hola@rutasonora.example`)
- Instagram (`rutasonora.ejemplo`; mientras lleve "ejemplo" se muestra como texto, sin enlace)
- la distancia al Cañón del Nacapule ("Cerca de San Carlos")
- las fechas del Festival Alfonso Ortiz Tirado ("Cada enero, consulta las fechas del año")
- la mejor temporada ("de octubre a abril")
- los aliados de hospedaje y experiencias ("Casa Portales y Remo Bahía")
- el aviso legal ("© 2026 Viajes Caliche", razón social de ejemplo)
- el aviso de privacidad (`privacy`): fecha de actualización, correo `privacidad@rutasonora.example` y el texto completo, que es de ejemplo. El domicilio queda como `[DATO: domicilio completo del responsable]` dentro del texto legal.

Queda un `[DATO]` sin valor que no se ve en la página: el número de WhatsApp (vacío: el botón de "Planea tu ruta" abre un correo). El enlace al aviso de privacidad del formulario y del pie lleva a la página propia `/aviso-de-privacidad/` (`app/aviso-de-privacidad`); si el cliente ya tiene su aviso en otra URL, cámbiala en `brand.privacyUrl`. Ningún valor de ejemplo es real: ni operador, ni aliados, ni correo, ni razón social.

## Fuente de la vista

La vista de muestra usa el kit de Adobe Fonts `yxy1zur` (Neue Haas Grotesk Display y Text, Bookmania). Ese kit es de Somi y su licencia cubre solo sus dominios autorizados: no forma parte de la venta. Antes de publicar, pon tu propio kit en `content/site.config.ts > fonts.stylesheets`, o quítalo y deja que entren los respaldos libres (Inter y Libre Caslon, de Google Fonts).

## Imágenes y mapa

- Fotos: 17 de Pexels en `public/images/`, con autor e ID en `credit` de `content/site.config.ts` (también salen en el pie, en "Créditos de fotos y mapa"). Varias son genéricas a propósito, y tres de ellas no son de Sonora (Baja California Sur y Arizona); su texto alternativo no dice un lugar que no son. La del hero (Baja California Sur) lleva la nota "Imagen ilustrativa" (`hero.photoNote`); bórrala cuando pongas una foto propia de Sonora. Cámbialas por fotos del cliente.
- Relieve del mapa (`relieve-sonora.webp`): hillshade de `scripts/geo/hillshade.py` sobre el DEM Terrarium de AWS Open Data (elevation-tiles-prod; fuentes SRTM, GMTED y ETOPO).
- Textura de piedra de los portales de Álamos (`relieve.webp`): generada en código con `scripts/textura-piedra.py` (ruido con NumPy, sin fotos ni descargas).
- Contornos: Natural Earth (dominio público). Trazo y distancias: OSRM con datos de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL).

Todas en WebP, con el lado mayor de hasta 1600 px.

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/ruta-sonora/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar, y las vistas previas al compartir (`og:image`, `og:url`) apuntan a `https://xl.somi.city/plantillas/ruta-sonora/` (`NEXT_PUBLIC_SOMI_ORIGIN`). Sin la variable sigue siendo una app Next normal en `/`, con `meta.url` como base.
