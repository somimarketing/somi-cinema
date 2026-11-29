# Plantilla: despacho legal premium

Next.js 16 (App Router) + Tailwind v4 + TypeScript. Lista para Vercel. Inspirada en el lenguaje visual de kopetzki.law (rejilla suiza, tipografía gigante, persianas al hacer scroll), con contenido propio en es-MX.

## Arranque

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start -- -p 3217
```

## Personalizar (todo en un archivo)

`content/site.config.ts` controla:

- `brand`: nombre, wordmark (texto del logo), logo SVG opcional, descripción y URL.
- `theme.colors`: paper, ink, mist, line, muted, accent, night, black. Se inyectan como variables CSS.
- `theme.fonts`: tipografía (ver «Tipografía» abajo).
- `nav`, `contact`, `images`, `footer`, `notFound`.
- `home.*`: cada sección de la home, en orden.
- `areas[]`: áreas de práctica. Cada una genera `/areas/[slug]`. El icono es una matriz de puntos: `"o"` acento, `"x"` tinta, `"."` vacío.
- `team[]`: integrantes. Cada uno genera `/equipo/[slug]`.
- `aboutPage`, `contactPage`, `privacyPage`.

Busca `[DATO]` y reemplázalo con información confirmada por el despacho. No inventes cifras, nombres, cédulas ni resultados.

Formulario: si `contact.formAction` está vacío, abre el correo del usuario con el mensaje. Pon ahí un endpoint (Formspree, Basin o API propia) para recibirlo directo.

Imágenes: están en `public/images` (Pexels, libres para uso comercial, ya graduadas en frío o B/N, en WebP de hasta 1600 px). Sustitúyelas manteniendo el nombre o cambia las rutas en `images`, `areas[].image` y `team[].image`. Usa retratos reales del equipo antes de publicar.

## Tipografía

La plantilla usa Neue Haas Grotesk desde el kit de Adobe Fonts `yxy1zur` de Somi. Ese kit tiene licencia a nombre de Somi y solo se sirve en los dominios que Somi autoriza, así que no funciona en tu sitio. Cámbialo antes de publicar, en `content/site.config.ts`, dentro de `theme.fonts`:

- Con tu propio kit de Adobe Fonts: pon su URL en `adobeKitCss` (por ejemplo `https://use.typekit.net/abc1234.css`) y los nombres CSS de sus familias en `display` y `text`, tal como aparecen en el kit. Agrega tu dominio en la configuración del kit.
- Con una fuente gratuita: deja `adobeKitCss: ""` y la plantilla usa Inter Tight (licencia SIL Open Font License), que ya viene incluida con `next/font` en `app/layout.tsx` (`Inter_Tight`). Para otra fuente libre, cambia esa importación en `app/layout.tsx` por otra de `next/font/google` (por ejemplo `Archivo` o `Schibsted_Grotesk`, ambas OFL) y conserva `variable: "--font-fallback"`.

Si el kit no carga (dominio no autorizado o sin conexión), las familias caen en este orden: Inter Tight, "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif (definido en `app/globals.css`, `--font-display` y `--font-sans`).

Nota para Somi: para que la vista previa en xl.somi.city muestre Neue Haas Grotesk, hay que agregar `xl.somi.city` a los dominios del kit `yxy1zur` en Adobe Fonts. Lo hace Santy desde su cuenta.

## Páginas

`/`, `/areas`, `/areas/[slug]`, `/equipo`, `/equipo/[slug]`, `/despacho`, `/contacto`, `/aviso-de-privacidad`, 404 propio.

## Movimiento

- Lenis para scroll suave (`components/smooth-scroll.tsx`).
- Efectos en `components/motion/`:
  - `vidrio-estriado.tsx` (**FlutedGlass**): vidrio estriado WebGL en el hero, con shader propio.
  - `texto-escalonado.tsx` (**StepText**): reveal por palabra de títulos gigantes.
  - `enfoque-resaltado.tsx` (**FocusHighlight**): entrada con desenfoque y barrido de color en palabras clave.
  - `cortina-scroll.tsx` (**ScrollWipe**): interludio a sangre que se revela con el scroll.
- Propios: `ui/blinds.tsx` (persianas horizontales ligadas al scroll), `home/process.tsx` (pasos que se rellenan), `ui/dot-icon.tsx`, `ui/fit-text.tsx` (wordmark a todo el ancho).

Todo respeta `prefers-reduced-motion`.

## Efectos de movimiento

Los cuatro efectos de `components/motion/` son código propio de Somi, escrito desde cero con motion, three y @react-three/fiber.

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/despacho-legal/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar, y el formulario de contacto no envía nada. Sin la variable sigue siendo una app Next normal.

## Deploy

`vercel` o importar el repo en Vercel. Antes de publicar: dominio en `brand.url`, agregar el dominio al kit de Adobe Fonts, y reemplazar todos los `[DATO]`.
