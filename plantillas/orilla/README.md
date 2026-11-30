# Orilla · plantilla de bienes raíces frente al mar (Somi XL · Sitios)

Sitio de una página para inmobiliarias y desarrollos de playa: casas, departamentos y terrenos donde el desierto toca el mar. "Orilla" es un nombre de ejemplo.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP (ScrollTrigger + Flip) · Lenis. Todo el movimiento es código propio, sin librerías de componentes de pago.

## Arrancar

```bash
npm install
npm run dev      # http://localhost:3430
npm run build && npm run start
```

Listo para Vercel, sin variables de entorno ni backend.

## Editar contenido

Todo vive en **`content/site.config.ts`**: marca, colores, tipografías, contacto, propiedades, desarrollo, galería, distancias, pasos y pie. Cambia ahí y el sitio se actualiza.

- **Propiedades** (`listings.items`): título, tipo (`casa`, `departamento`, `terreno`), operación (`venta`, `renta`), zona, precio, recámaras, baños, m², resumen, características, foto de portada, foto al pasar el cursor y galería. Los filtros y los contadores salen solos de estos datos. En terrenos deja `bedrooms` y `bathrooms` vacíos.
- **WhatsApp** (`contact.whatsapp`): número con lada, solo dígitos. Mientras sea [DATO], los botones abren WhatsApp para elegir contacto. Cada ficha, el desarrollo y el formulario arman su propio mensaje.
- **Sol de hoy** (`geo`): latitud, longitud y zona horaria. Amanecer, atardecer y hora local se calculan en el navegador.
- **Tipografía**: Helvetica Neue LT Pro (titulares ligeros y texto) con P22 Cezanne Pro, letra manuscrita, en las palabras destacadas de cada titular (las que van en `<em>`). Las dos del kit de Adobe Fonts `mwl5cya`; si cambias de dominio, agrégalo al kit. Respaldo: Inter.
- **Portada en video**: `public/video/orilla-portada.mp4` (1920 px, 2.6 MB) y `orilla-portada-movil.mp4` (1080 px, 1 MB), 5 s en bucle y sin sonido; la foto `acantilados-playa-atardecer.webp` es su póster y su primer cuadro. Cámbialos en `content/site.config.ts > hero.video`.

Todo lo marcado **[DATO]** es información real del cliente que falta: precios, metros, recámaras, nombre del desarrollo y del asesor, teléfono, correo, dirección, Instagram, distancias y aviso de privacidad. No se inventa.

## Secciones

1. **Portada**: la foto aérea se parte justo en la línea de costa; el mar se va a la izquierda, el desierto a la derecha y aparece la casa con alberca infinita.
2. **La casa**: párrafo que se ilumina palabra por palabra, con fotos dentro del texto.
3. **Propiedades**: filtros por tipo y operación con reacomodo animado (GSAP Flip), ficha lateral con galería y WhatsApp.
4. **Desarrollo destacado**: texto fijo, datos y fotos que se abren desde una línea, como el horizonte.
5. **La vida aquí**: recorrido horizontal de un día con un sol que cruza el arco (carrusel nativo en móvil).
6. **El lugar**: fotos superpuestas, distancias y el sol de hoy.
7. **Cómo comprar**: cuatro pasos sobre una línea que se dibuja.
8. **Contacto**: retrato del asesor y formulario que arma el mensaje de WhatsApp (no guarda datos).
9. **Pie**: se descubre debajo del contenido, con el atardecer y la marca a todo lo ancho.

Con "reducir movimiento" no hay scroll suave, fijados ni animaciones: todo se muestra completo.

## Imágenes

En `public/images/`, de Pexels (licencia libre), con crédito en `credit` dentro del config. Cámbialas por fotos reales del cliente con su `width` y `height`.

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del cliente: zonas, precios, recámaras, baños y m² de cada propiedad, sus características, el desarrollo destacado, las distancias, el asesor, el teléfono (55 0000 0000), el correo, la dirección, el horario, Instagram, el número de WhatsApp (vacío: los botones abren WhatsApp para elegir contacto) y el enlace al aviso de privacidad. Ningún valor de ejemplo es real: ni nombres, ni precios, ni direcciones, ni teléfonos.

## Fuente de la vista

La vista de muestra usa el kit de Adobe Fonts `mwl5cya`. Ese kit está a nombre de la cuenta de Santy y su licencia cubre solo sus dominios autorizados: no viene con la compra. Antes de publicar, pon tu propio kit en `content/site.config.ts > theme.fonts.adobeKitCss`, o quita el kit y deja que entren los respaldos libres (Inter, con `next/font`).

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/orilla/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal en `/`. Las fotos de `public/images/` están en WebP de hasta 1600 px por lado.
