# Grupo Vejar · inicio "Atardecer" (Somi XL, hecho a la medida)

El inicio del sitio de Grupo Vejar, el grupo de logística portuaria de Guaymas que Somi construyó para el cliente
(vejar.somi.city). Va en la tienda como ejemplo de trabajo a la medida, no como plantilla en venta: la marca, los
teléfonos, la dirección y las fotos son del cliente y son reales.

Sitio estático: `index.html`, `site.css`, `site.js`, la capa `atardecer.css` / `atardecer.js` y la portada en `intro/`.
Sin paso de compilación ni librerías; toda la animación es CSS y JavaScript escritos a mano. Tipografías: Geist e Inter
de Google Fonts (no usa kits de Adobe).

## De dónde sale cada archivo

- Del zip `vejar-home-atardecer.zip` (29 nov 2026): `index.html`, `atardecer.css`, `atardecer.js`, `intro/` completo y
  `img/azx-dia-*`, `img/*-calido`.
- El zip es un parche para el sitio en vivo y no trae la base. Estos archivos se tomaron de vejar.somi.city el mismo día,
  sin cambios: `site.css`, `site.js`, `img/logo`, `img/logow`, `img/h-sonora`, `img/r-*` (las fotos del menú) y
  `media/*-sm` (las fotos de las siete empresas).
- Las ligas a las páginas de cada empresa (AZX, Sonora Logistics, AAVSA, Aceros de Sonora, SEISA, MACOVE, SEOPSA) van a
  vejar.somi.city, porque esas páginas no están aquí.

## Cambios contra el zip

- Fotos en WebP con el lado mayor de hasta 1600 px: los JPG y PNG se pasaron a WebP; `poster-2880` y `poster-1920`
  se cambiaron por un solo `poster-1600`; `grain.png` pasó a `grain.webp` (sin pérdida).
- Los 360 cuadros de la portada (`intro/frames/d`, 1920 px, y `intro/frames/m`, 1280 px) quedan como venían, porque
  ya pesan poco (unos 57 KB y 31 KB cada uno) y volver a comprimirlos solo ahorraba un 9 %.
- Nada más del contenido cambió.

## La portada

`section.vi` es una toma de 180 cuadros de un tractocamión al atardecer que avanza con el scroll (300vh de recorrido)
y se dibuja en un `<canvas>`. Escritorio carga `intro/frames/d/`, un teléfono en vertical `intro/frames/m/`.
`intro/frames/colors.json` trae el color del cielo y del piso de cada cuadro para rellenar los bordes. Con movimiento
reducido se queda el póster fijo.

## Vista de la tienda

`vista/` es una copia exacta de esta carpeta sin este README; es lo único que se sirve en `/plantillas/grupo-vejar/`.
Si cambias algo, cámbialo aquí y vuelve a copiarlo a `vista/`.
