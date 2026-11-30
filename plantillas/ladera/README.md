# Ladera · plantilla de casas modulares (Somi XL)

Sitio de una página para una constructora de casas modulares que vende cabañas como inversión para rentar (Airbnb) en zonas de bosque. La marca de muestra es Ladera Casas Modulares, ficticia: cada precio, cifra y dato del sitio es inventado.

Secciones: portada con un recorrido de cámara alrededor de la casa que avanza con el scroll, rentabilidad (tarifa, ocupación e ingreso con conteo animado), por qué rinde más, proceso con la casa en vista explotada por capas, modelos con calculadora de renta, garantías, preguntas frecuentes y formulario de visita por WhatsApp. Páginas aparte: aviso de privacidad, términos y 404.

Stack: Vite 6 · TypeScript · GSAP 3.13 con ScrollTrigger · Lenis. Sin framework ni librería de componentes; todo el código de animación es propio.

## Arrancar

```bash
npm install            # o bun install (el repo trae bun.lock)
npm run dev
npm run build          # deja el sitio estático en dist/
```

`vite.config.ts` usa `base: "./"`, así que `dist/` funciona en cualquier carpeta: en la raíz de un dominio y también bajo `/plantillas/ladera/`. La vista de la tienda (`vista/`) es una copia de `dist/`; después de cambiar algo, vuelve a construir y copia `dist/` a `vista/`.

## Editar contenido

- `src/config.ts`: cifras de rentabilidad, modelos (superficie, recámaras, huéspedes, precio, tarifa por noche), calculadora y tiempos de animación.
- `index.html`: todo el texto visible, preguntas frecuentes (también en el JSON-LD del `<head>`), garantías y opciones del formulario.
- `aviso-de-privacidad.html` y `terminos.html`: textos legales de muestra.

## Datos de ejemplo

El sitio no tiene huecos `[DATO]` en pantalla: todo viene lleno con datos ficticios. Los números de `src/config.ts` llevan el comentario `// [DATO] ejemplo`. Antes de publicar el sitio de un cliente, cambia por datos reales:

- Las cifras de rentabilidad (tarifa por noche, ocupación, ingreso mensual) y la nota "Promedios de las casas Ladera que administramos en 2025".
- Precios, superficies y tarifas de los tres modelos (Refugio, Mirador, Lago) y el 30% de costos de operación de la calculadora.
- En `index.html`: "186 casas entregadas desde 2019", "19 noches al mes", 14 semanas de entrega, 6 días de montaje, 9 semanas en planta, 72 horas para el precio, 9 casas al mes, la planta en Zapopan, Jalisco, los 3.2 kW solares y el recibo de $164 MXN, los $4,500 MXN por día de retraso, los 180 km de traslado y los $38 MXN por kilómetro, la garantía de 10 y 2 años, la comisión de 18% por administración, el financiamiento (30% de enganche, 12 a 60 meses), los estados donde se entrega y las ciudades del formulario (Mazamitla, Tapalpa, Valle de Bravo).
- Aviso de privacidad: falta el domicilio del responsable y el medio para pedir los derechos ARCO (correo o teléfono). Agrégalos con los del cliente; el aviso de muestra no los trae.
- Términos: revisar con el cliente.

## Formulario

El formulario valida nombre, WhatsApp de 10 dígitos, ubicación y modelo, y muestra el mensaje de "Listo" sin enviar nada: no hay servidor ni destino. Antes de publicar, conéctalo al canal del cliente (WhatsApp, correo o CRM).

## Tipografía

Las familias de `src/styles.css` son Neue Haas Grotesk Text y Display (nombres de Adobe Fonts), pero el sitio no carga ningún kit: sin la fuente instalada se ve en Helvetica Neue, Helvetica o Arial. Si se agrega un kit de Adobe Fonts, que sea el del cliente; los kits de Somi no son parte de una venta.

## Imágenes

`public/img/` (escenas en 960, 1280 y 1600 px) y `public/frames/` (121 cuadros de escritorio a 1600x890 y 61 de teléfono a 1280x712, de un mismo movimiento de cámara de 10 s). La fuente y la licencia son desconocidas: el zip no trae créditos. Parecen renders generados de casas ficticias. Ver `plantillas/IMAGENES.md`. Cambia las imágenes por las del cliente antes de publicar.

`public/og.webp` es la imagen para redes. Algunas redes leen mejor JPG en `og:image`; si el cliente lo necesita, expórtala en JPG.
