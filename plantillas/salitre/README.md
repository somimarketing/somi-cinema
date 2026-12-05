# Salitre · plantilla de restaurante de mar (Somi XL)

Next.js (App Router) + Tailwind v4 + TypeScript. Movimiento escrito a mano con GSAP ScrollTrigger y Lenis.

## Editar
Todo el contenido vive en `content/site.config.ts`: textos, carta, fotos, colores, tipografías, horarios, contacto y reservaciones. Busca `[DATO]` para ver cada dato pendiente del cliente.

- Títulos: `*palabra*` se muestra en itálica y `\n` hace salto de línea.
- Reservaciones: el formulario arma un mensaje y abre WhatsApp con `contact.whatsapp` (solo números con lada). No guarda datos.
- Tipografías: cambia `fonts.stylesheet` (Google Fonts o kit de Adobe) y los nombres de familia.
- Fotos: en `public/images/`, de Pexels con crédito en `credit`. Sustitúyelas por fotos del restaurante.

## Secciones
Portada con intro de horizonte · La casa (texto que se entinta) · Del agua a la mesa (recorrido horizontal) · La carta (vista previa al cursor) · El lugar (foto que se expande) · La cocina · Reservar (frase con WhatsApp) · Pie.

Páginas aparte: `/aviso-de-privacidad` y la página 404 en español (`app/not-found.tsx`, textos en `notFound`).

## Comandos
```
npm install
npm run dev     # http://localhost:3410
npm run build
```
Capturas de QA: `python3 scripts/shoot.py http://localhost:3410 previews/final`

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del cliente: los precios de la carta, el horario, la dirección, el teléfono (55 0000 0000), el correo, Instagram, el enlace a mapas, el número de WhatsApp (vacío: el botón abre WhatsApp para elegir contacto), la capacidad, la terraza, el estacionamiento, la historia y el nombre del chef (Tomás Arce es inventado), los grupos y el texto del aviso de privacidad (`privacy`). Ningún valor de ejemplo es real: ni nombres, ni precios, ni direcciones, ni teléfonos.

Enlaces vacíos en la muestra: Instagram (`contact.instagram.href`), mapas (`contact.mapsUrl`) y la carta en PDF (`menu.pdf.href`). Vacíos se muestran como texto o no aparecen: "Cómo llegar" baja a la dirección y "Abrir en mapas" se oculta. Al llenarlos se vuelven enlaces.

El aviso de privacidad es una página propia (`/aviso-de-privacidad`, texto en `privacy`). Su letra chica lista los `[DATO: ...]` legales que el cliente debe completar: responsable, domicilio y correo para derechos ARCO.

## Fuente de la vista

La vista de muestra usa el kit de Adobe Fonts `yxy1zur`. Ese kit está a nombre de la cuenta de Santy y su licencia cubre solo sus dominios autorizados: no viene con la compra. Antes de publicar, pon tu propio kit en `content/site.config.ts > fonts.stylesheets`, o quita el kit y deja que entren Inter Tight e Instrument Sans de Google Fonts, que ya están en esa lista.

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/salitre/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal en `/`. Las fotos de `public/images/` están en WebP de hasta 1600 px por lado.
