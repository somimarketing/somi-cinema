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
- Revisión antes del lanzamiento (4 dic 2026): metadatos Open Graph con el póster como imagen, `<link rel="icon" href="data:,">`
  para que el navegador no pida `/favicon.ico` a la raíz de xl.somi.city (contesta con la página de acceso, 401), y una liga
  al aviso de privacidad integral del cliente junto al botón del formulario de cotización. El sitio en vivo
  (vejar.somi.city) no tiene esa liga junto al formulario.

- Segunda revisión (4 dic 2026), solo en esta vista de la tienda:
  - `noindex` y `<link rel="canonical" href="https://vejar.somi.city/">`, para que la copia no compita en buscadores con el
    sitio del cliente.
  - Favicon `img/favicon.png`: el cuadro rojo con la cruz recortado tal cual del `img/logo.webp` del cliente (72 × 72 px),
    sin redibujar nada. Reemplaza al icono vacío.
  - Las ligas internas (`index.html#cobertura`, `#nosotros`, `#empleo`, `#cotizar`) pasan a `#cobertura` y similares, así que
    se desplazan en la misma página en vez de recargarla. El logo y "Inicio" siguen yendo a `index.html`.
  - Contraste: `--ink-3` pasa de `#8E857C` a `#736B63` (texto chico como "(opcional)", "Nada se envía desde esta página" y las
    etiquetas Corporativo, WhatsApp y Correo, ahora 4.5:1 o más); el texto chico de la tarjeta roja "Cotizar" y el botón rojo del
    pie quedan en blanco (en el pie se veía gris sobre rojo, 2:1).
  - Carga: `intro/intro.js` ya no baja los 180 cuadros al abrir la página. Primero solo el póster; después del evento `load`, la
    pasada gruesa (12 cuadros); el resto en cuanto el visitante empieza a desplazarse o tras 6 s en la página (con Ahorro de
    datos o en 2G espera al scroll). La animación, ya cargada, es la misma. Sin desplazarse, en los primeros 4.5 s baja
    unos 0.98 MB en escritorio (antes 10.4 MB) y 0.69 MB en teléfono (antes 5.9 MB); quien recorre la portada sigue bajando
    los 180 cuadros, igual que antes.
  - Nada del texto, la marca ni las fotos cambió. Si el cliente quiere lo mismo en vejar.somi.city, se copian estos cambios
    (menos `noindex` y `canonical`).

## La portada

`section.vi` es una toma de 180 cuadros de un tractocamión al atardecer que avanza con el scroll (300vh de recorrido)
y se dibuja en un `<canvas>`. Escritorio carga `intro/frames/d/`, un teléfono en vertical `intro/frames/m/`.
`intro/frames/colors.json` trae el color del cielo y del piso de cada cuadro para rellenar los bordes. Con movimiento
reducido se queda el póster fijo.

## Vista de la tienda

`vista/` es una copia exacta de esta carpeta sin este README; es lo único que se sirve en `/plantillas/grupo-vejar/`.
Si cambias algo, cámbialo aquí y vuelve a copiarlo a `vista/`.
