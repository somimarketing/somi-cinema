# Torre corporativa · plantilla Next.js

Sitio de una sola página para un centro de negocios / torre de oficinas clase A. Interfaz monocroma (blanco, negro, gris #F5F5F5), el color sale de las fotos. Escultura helicoidal 3D ligada al scroll, secciones que suben sobre la anterior, parallax, mapa vectorial y footer con logotipo gigante espaciado.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP ScrollTrigger · Lenis · React Three Fiber / three.js. Todo el código de efectos es propio, sin librerías de componentes de pago.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start -- -p 3330
```

Listo para Vercel: importa el repo, sin variables de entorno.

## Editar contenido

Todo vive en **`content/site.config.ts`**:

| Bloque | Qué controla |
| --- | --- |
| `brand` | nombre, letras del logotipo gigante (`wordmark`, 3 o 4 letras), descripción, URL |
| `theme` | colores, kit de Adobe Fonts y familias, número de láminas de la hélice (escritorio / móvil) |
| `nav` | botón de menú, CTA "Elige una oficina", enlaces del menú y contacto |
| `cookies` | aviso de cookies; `enabled: false` lo quita |
| `hero` | título superior y nota lateral |
| `momentum` | imagen completa + titular dividido izquierda / derecha |
| `format` | párrafo, etiquetas, imágenes que suben una sobre otra y titular de tres palabras |
| `interlude` | imagen que se abre a pantalla completa |
| `towers` | textos de cada torre (se relevan mientras gira la hélice) |
| `materials` | imagen de fachada + panel gris con escultura metálica 3D |
| `location` | titular, imagen, columnas de distancia (`columns`), etiquetas del mapa (`map.labels`, en % del mapa) y texto del marcador |
| `people` | plaza con titular, párrafo y galería de 3 imágenes en perspectiva |
| `status` | imagen de planta baja + titular |
| `floors` | niveles: número, imagen y texto. El número gigante rueda de uno a otro |
| `offices`, `footer` | titular final, botones de filtro, textos entre letras del logotipo, enlaces y aviso legal |
| `privacy` | texto del aviso de privacidad, en la página `/aviso-de-privacidad` (enlazada desde el pie y el aviso de cookies) |

Reglas de copy: es-MX, sin guiones largos. Titulares y párrafos en minúscula de oración; las mayúsculas solo salen por CSS en etiquetas pequeñas, botones y navegación. **Todo dato marcado con [DATO] (nombre, torres, m², niveles, distancias, ubicación, precios) debe confirmarse con el desarrollador antes de publicar.**

### Imágenes

Están en `public/images/`, en WebP de hasta 1600 px por lado (la primera torre es foto de Santy; el resto son fotos libres de Pexels con crédito en `credit`, graduadas en frío). Son de referencia: sustitúyelas por renders del proyecto manteniendo `width` y `height` reales. Para URLs remotas ya están permitidos `images.unsplash.com` e `images.pexels.com` en `next.config.ts`.

### Tipografía

La vista de muestra usa el kit de Adobe Fonts `yxy1zur` (Neue Haas Grotesk Display y Text). Ese kit está a nombre de la cuenta de Santy y su licencia cubre solo sus dominios autorizados: **no lo uses en tu sitio**, aunque llegue a cargar, y no viene con la compra. Antes de publicar, cambia la fuente así:

1. **Tu propio kit de Adobe Fonts** (necesitas una suscripción de Creative Cloud): crea un kit con Neue Haas Grotesk Display y Text, agrega tu dominio en el kit y, en `content/site.config.ts > theme.fonts`, pon la URL de tu kit en `adobeKitCss` (`https://use.typekit.net/<tu-kit>.css`). Si usas otras familias, cambia `display` y `text` por los nombres CSS que muestra el kit.
2. **Una fuente libre**, sin cuenta: en `content/site.config.ts > theme.fonts` deja `adobeKitCss: ""` (así no se carga ningún kit) y `display: "var(--font-fallback)"`, `text: "var(--font-fallback)"`. El sitio queda en **Inter** (SIL OFL 1.1), que ya se descarga y se sirve desde tu dominio con `next/font` en `app/layout.tsx`. Para otra libre, por ejemplo **Inter Tight** o **Hanken Grotesk** (ambas SIL OFL 1.1), cambia en `app/layout.tsx` la importación `Inter` de `next/font/google` por `Inter_Tight` o `Hanken_Grotesk` con los mismos pesos (300, 400, 500).

La pila de respaldo está en `app/globals.css` (`--font-display` y `--font-sans`): kit, luego Helvetica Neue, Inter, Arial y la fuente del sistema. Si el kit no carga, la página se sigue viendo bien.

**Nota para Somi:** para que la vista en `xl.somi.city` muestre la fuente real, Santy debe agregar `xl.somi.city` a los dominios del kit `yxy1zur` en Adobe Fonts (lo hace él desde su cuenta). Sin eso la vista se ve con Inter.

### Mapa

El trazo del mapa es arte genérico en `lib/map-art.ts` (calles, anillo, manzanas). Para un proyecto real reemplaza esas rutas por el SVG del plano de ubicación (viewBox 1600 × 900) y ajusta `location.map.labels`.

### Hélice 3D

`components/three/helix.tsx`: láminas delgadas instanciadas sobre una espiral. El scroll la gira, cambia el número de vueltas y "desenreda" las láminas. Cada sección que la muestra lleva `data-helix` con su pose (`x`, `y`, `s`, `rx`, `rz`, `dark`) vía `helixAttr()`; el lienzo mezcla las poses según cuánto ocupa cada sección en pantalla y pasa a modo oscuro en la ubicación. En móvil usa menos láminas y menor resolución.

### Animaciones por atributo

`components/motion-director.tsx` aplica: `data-pin-over` (la sección queda fija y la siguiente sube encima), `data-parallax`, `data-speed`, `data-slide-up`, `data-blur-in`, `data-split-in`, `data-rise`. Las escenas fijas propias (portada, imágenes apiladas, torres, mapa, niveles, galería) están en cada componente de `components/sections/`.

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del desarrollador: el nombre ("ALZA" es inventado), la URL, el teléfono (55 0000 0000), el correo (`.example`), la dirección, la nota lateral de la portada, superficies, niveles, fecha de entrega, distancias, etiquetas del mapa, metros de plaza, altura de vestíbulos y elevadores, el número de oficinas disponibles, el precio por m², el aviso legal del pie y el aviso de privacidad. Ningún valor de ejemplo es real.

- Los dos botones de cierre ("oficinas disponibles" y "Buscar por superficie y nivel") abren WhatsApp con el mensaje listo y sin número; pon el número de ventas en `offices.filters` (`https://wa.me/52XXXXXXXXXX?text=...`).
- Instagram y LinkedIn van sin enlace (`href: ""`) y se ven como texto; pon la URL de cada red para que sean enlaces.
- El aviso legal del pie dice que ALZA es una marca de ejemplo; en un sitio real cámbialo por "Imágenes ilustrativas. Precios vigentes al [fecha]." Los precios anunciados se respetan (LFPC art. 7).
- El aviso de cookies dice que el sitio no usa cookies de medición ni de publicidad, que es lo que hace la plantilla. Si agregas analítica o píxeles, cambia el texto y permite rechazarlas.

## Accesibilidad y rendimiento

- `prefers-reduced-motion`: sin scroll suave, sin pins ni scrub; la hélice queda quieta y los niveles se muestran como lista.
- Cursor de punto solo con puntero fino; en táctil se usa el cursor del sistema.
- Menú con `aria-expanded`, cierre con Escape. Mapa con `aria-label` descriptivo.
- Fuente: ver **Tipografía**. Si el kit no carga, el texto cae a Helvetica Neue (Mac) o a Inter, que va incluida.

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/torre/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal en `/`.
