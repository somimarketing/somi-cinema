# Somi Extended Library · plantilla de bienes raíces frente al mar (Somi XL · Sitios)

Sitio de una página para inmobiliarias y desarrollos de playa: casas, departamentos y terrenos donde el desierto toca el mar. La vista de muestra lleva la marca de Somi: el ícono XL y el nombre "Somi Extended Library". Cámbiala por la del cliente (ver "Marca").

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

- **Marca** (`brand`): nombre, descriptor y logotipo. El logotipo va en dos archivos, uno blanco para fondos oscuros (`onDark`) y uno oscuro para fondos claros (`onLight`), y la barra superior cambia entre los dos según la sección que tiene debajo. Por debajo de 48 px de alto va el ícono (`logo.icon`, en la barra); de 48 px para arriba, la marca completa (`logo.main`, en el pie). La vista de muestra usa los archivos de Somi XL de `public/brand/` y `app/icon.svg` como favicon: pon los del cliente en su lugar y ajusta `logo.ratio` (ancho entre alto). No recolorees el logotipo con CSS.
- **Colores** (`theme.colors`): salen del video de la portada. Crema al sol `#F4EAD8` de fondo, arena `#E9D6B4`, arenisca dorada `#B98443`, cielo gris azul `#A7B3AF`, bruma dorada `#EFD9B0`, agua verde azulada `#1E4A45` y `#12302D` en las secciones oscuras, acento `#2C6961`, sol `#E3A04A` y texto `#221E17`. La arenisca y el sol son solo decorativos (filetes, puntos, rayos): no los uses para texto chico.

- **Propiedades** (`listings.items`): título, tipo (`casa`, `departamento`, `terreno`), operación (`venta`, `renta`), zona, precio, recámaras, baños, m², resumen, características, foto de portada, foto al pasar el cursor y galería. Los filtros y los contadores salen solos de estos datos. En terrenos deja `bedrooms` y `bathrooms` vacíos.
- **WhatsApp** (`contact.whatsapp`): número con lada, solo dígitos. Mientras sea [DATO], los botones abren WhatsApp para elegir contacto. Cada ficha, el desarrollo y el formulario arman su propio mensaje.
- **Sol de hoy** (`geo`): latitud, longitud y zona horaria. Amanecer, atardecer y hora local se calculan en el navegador.
- **Tipografía**: Helvetica Neue LT Pro (titulares ligeros y texto) con P22 Cezanne Pro, letra manuscrita, en las palabras destacadas de cada titular (las que van en `<em>`). Las dos del kit de Adobe Fonts `mwl5cya`; si cambias de dominio, agrégalo al kit. Respaldo: Inter.
- **Portada en video**: `public/video/orilla-portada.mp4` (1920 px, 2.6 MB) y `orilla-portada-movil.mp4` (1080 px, 1 MB), 5 s en bucle y sin sonido; la foto `acantilados-playa-atardecer.webp` es su póster y su primer cuadro. Cámbialos en `content/site.config.ts > hero.video`. El video se descarga una sola vez: la mitad izquierda es el `<video>` y la derecha es un `<canvas>` que copia cada cuadro (`components/sections/hero.tsx`). Con "reducir movimiento" no se descarga: queda el póster.

Todo lo marcado **[DATO]** es información real del cliente que falta: precios, metros, recámaras, nombre del desarrollo y del asesor, teléfono, correo, dirección, Instagram, distancias y aviso de privacidad. No se inventa.

## Secciones

1. **Portada**: el video de la caleta se parte por el centro; cada mitad se va a su lado y aparece la casa con alberca infinita.
2. **La casa**: párrafo que se ilumina palabra por palabra, con fotos dentro del texto y la luz de la tarde entrando en rayos.
3. **Propiedades**: filtros por tipo y operación con reacomodo animado (GSAP Flip), ficha lateral con galería y WhatsApp.
4. **Desarrollo destacado**: sobre el agua verde azulada, con rayos de sol que acompañan el recorrido; texto fijo, datos y fotos que se abren desde una línea, como el horizonte.
5. **La vida aquí**: el cielo gris azul de la portada que se llena de bruma dorada mientras un sol cruza el arco y las fotos avanzan de lado (carrusel nativo en móvil).
6. **El lugar**: fotos superpuestas, distancias y el sol de hoy.
7. **Cómo comprar**: cuatro pasos sobre una línea que se dibuja.
8. **Contacto**: retrato del asesor y formulario que arma el mensaje de WhatsApp (no guarda datos).
9. **Pie**: se descubre debajo del contenido, con la misma caleta de la portada, el logotipo completo y el nombre de la marca.

Con "reducir movimiento" no hay scroll suave, fijados ni animaciones (los rayos se quedan quietos): todo se muestra completo. La portada no se abre; la casa y "La línea del agua" aparecen justo debajo, quietas.

## Páginas

- `/aviso-de-privacidad`: aviso de privacidad integral (LFPDPPP 2025). Su texto vive en `content/site.config.ts > privacyPage`; el pie y el formulario de contacto enlazan ahí (`footer.legalHref`).
- Página 404 en español (`app/not-found.tsx`).

## Imágenes

La foto que aparece detrás de la portada al bajar ("La línea del agua", también la imagen para redes) es `villa-alberca-infinita.webp`, de Pexels. Hasta el 4 dic 2026 era `amigos-alberca.webp`, la foto de la alberca que dio Santy (fuente y licencia por confirmar); quedó en `retirada/`, fuera de `public/`, para que la vista no la sirva. Para volver a ella, desde esta carpeta: `mv retirada/amigos-alberca.webp public/images/ && sed -i 's/image: img.villaAlberca,/image: img.amigosAlberca,/' content/site.config.ts`, y reconstruye la vista.

El retrato del asesor es de Pexels y lleva la nota "Imagen de referencia. Nombre de ejemplo." (`agent.photoNote`): quítala cuando pongas la foto y el nombre reales. El pie dice "Fotos: Pexels y Somi" porque la portada, su video y la foto del pie son de Somi.

En `public/images/`, de Pexels (licencia libre), con crédito en `credit` dentro del config. Cámbialas por fotos reales del cliente con su `width` y `height`. Todas pasan por la misma gradación (clase `.grade` en `app/globals.css`: un poco de sepia y una capa de luz dorada arriba y agua verde azulada abajo) para que se vean con la luz de la portada; quítala si las fotos del cliente ya vienen corregidas.

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del cliente: zonas, precios, recámaras, baños y m² de cada propiedad, sus características, el desarrollo destacado, las distancias, el asesor, el teléfono (55 0000 0000), el correo, la dirección, el horario, Instagram, el número de WhatsApp (vacío: los botones abren WhatsApp para elegir contacto), la nota del retrato del asesor y el texto del aviso de privacidad (`privacyPage`: responsable, domicilio, finalidades, transferencias, correo para derechos ARCO y fecha). Ningún valor de ejemplo es real: ni nombres, ni precios, ni direcciones, ni teléfonos.

## Fuente de la vista

La vista de muestra usa el kit de Adobe Fonts `mwl5cya`. Ese kit está a nombre de la cuenta de Santy y su licencia cubre solo sus dominios autorizados: no viene con la compra. Antes de publicar, pon tu propio kit en `content/site.config.ts > theme.fonts.adobeKitCss`, o quita el kit y deja que entren los respaldos libres (Inter, con `next/font`).

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/orilla/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal en `/`. Las fotos de `public/images/` están en WebP de hasta 1600 px por lado.
