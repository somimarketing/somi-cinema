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

`vite.config.ts` usa `base: "./"`, así que `dist/` funciona en cualquier carpeta: en la raíz de un dominio y también bajo `/plantillas/ladera/`. La vista de la tienda (`vista/`) es una copia de `dist/`; después de cambiar algo, constrúyela con `SOMI_VISTA=1 npm run build` y copia `dist/` a `vista/`. Con `SOMI_VISTA=1` la imagen para redes apunta a `https://xl.somi.city/plantillas/ladera/og.webp` y el formulario dice que es una vista de muestra en lugar de prometer una respuesta.

En el sitio del cliente construye con `SITE_URL=https://dominio-del-cliente/ npm run build`: las redes no leen una ruta relativa en `og:image`.

## Editar contenido

- `src/config.ts`: cifras de rentabilidad, modelos (superficie, recámaras, huéspedes, precio, tarifa por noche), calculadora y tiempos de animación.
- `index.html`: todo el texto visible, preguntas frecuentes (también en el JSON-LD del `<head>`), garantías y opciones del formulario.
- `aviso-de-privacidad.html` y `terminos.html`: textos legales de muestra.

## Datos de ejemplo

El sitio no tiene huecos `[DATO]` en pantalla: todo viene lleno con datos ficticios. Los números de `src/config.ts` llevan el comentario `// [DATO] ejemplo`. Antes de publicar el sitio de un cliente, cambia por datos reales:

- Las cifras de rentabilidad (tarifa por noche, ocupación, ingreso mensual) y la nota "Cifras de ejemplo: Ladera es una marca ficticia", que con datos reales dice de dónde salen (por ejemplo "Promedios de las casas que administramos en 2025").
- La segunda frase del pie ("Marca de ejemplo: precios, cifras, plazos y garantías son ficticios."): quítala cuando todo sea real.
- Precios, superficies y tarifas de los tres modelos (Refugio, Mirador, Lago) y el 30% de costos de operación de la calculadora.
- En `index.html`: "186 casas entregadas desde 2019 · cifra de ejemplo" (con el dato real del cliente quita "· cifra de ejemplo"), 14 semanas de entrega, 6 días de montaje, 9 semanas en planta, 72 horas para el precio, 9 casas al mes, la planta en Zapopan, Jalisco, los 3.2 kW solares, los $4,500 MXN por día de retraso, los 180 km de traslado y los $38 MXN por kilómetro, la garantía de 10 y 2 años, la comisión de 18% por administración, los estados donde se entrega y las ciudades del formulario (Mazamitla, Tapalpa, Valle de Bravo).
- Promesas que el cliente debe poder respaldar (LFPC art. 32): la plantilla dice "Lista para rentar desde el primer mes" y no promete rentabilidad ni un recibo de luz. Si el cliente tiene datos de ocupación, ahorro o tiempos frente a obra tradicional, publícalos con su fuente.
- Financiamiento: la plantilla solo dice que existe, sujeto a aprobación de crédito. Si el cliente publica enganche, plazos, tasa o mensualidad, debe publicar también el CAT y las condiciones.
- Aviso de privacidad (`aviso-de-privacidad.html`) y aviso simplificado bajo el formulario (`index.html`): el domicilio "Calle de ejemplo 100, Zapopan, Jalisco", el correo privacidad@ladera.example, el plazo de 24 meses, los 20 días hábiles de respuesta y la fecha son de muestra. Cámbialos por los del cliente.
- Términos: revisar con el cliente. "IVA incluido" solo si el cliente cobra IVA en la casa (que lo confirme su contador), y el financiamiento con sus condiciones reales (tasa, CAT y plazos) antes de anunciarlo.

## Formulario

El formulario valida nombre, WhatsApp de 10 dígitos, ubicación y modelo, y muestra el mensaje de "Listo" sin enviar nada: no hay servidor ni destino. Antes de publicar, conéctalo al canal del cliente (WhatsApp, correo o CRM).

## Tipografía

Las familias de `src/styles.css` son Neue Haas Grotesk Text y Display (nombres de Adobe Fonts), pero el sitio no carga ningún kit: sin la fuente instalada se ve en Helvetica Neue, Helvetica o Arial. Si se agrega un kit de Adobe Fonts, que sea el del cliente; los kits de Somi no son parte de una venta.

## Imágenes

`public/img/` (escenas en 960, 1280 y 1600 px) y `public/frames/` (121 cuadros de escritorio a 1600x890 y 61 de teléfono a 1280x712, de un mismo movimiento de cámara de 10 s). La primera carga solo pide 12 cuadros clave; el resto se pide cuando el visitante empieza a bajar (`whenVisitorMoves` en `src/main.ts`). La fuente y la licencia son desconocidas: el zip no trae créditos. Parecen renders generados de casas ficticias. Ver `plantillas/IMAGENES.md`. Cambia las imágenes por las del cliente antes de publicar.

`public/og.webp` es la imagen para redes. Algunas redes leen mejor JPG en `og:image`; si el cliente lo necesita, expórtala en JPG.

## Fuente de la vista

La vista de muestra carga el kit de Adobe Fonts `mwl5cya` para Neue Haas Grotesk Display. Ese kit es de Somi y su licencia cubre solo sus dominios: no viene con la compra. Pon el kit del cliente en `index.html` o deja que entren Helvetica Neue y Arial.
