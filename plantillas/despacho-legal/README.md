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
- `theme.fonts`: kit de Adobe Fonts (`https://use.typekit.net/yxy1zur.css`) y familias. Respaldo gratuito: Inter Tight.
- `nav`, `contact`, `images`, `footer`, `notFound`.
- `home.*`: cada sección de la home, en orden.
- `areas[]`: áreas de práctica. Cada una genera `/areas/[slug]`. El icono es una matriz de puntos: `"o"` acento, `"x"` tinta, `"."` vacío.
- `team[]`: integrantes. Cada uno genera `/equipo/[slug]`.
- `aboutPage`, `contactPage`, `privacyPage`.

Busca `[DATO]` y reemplázalo con información confirmada por el despacho. No inventes cifras, nombres, cédulas ni resultados.

Formulario: si `contact.formAction` está vacío, abre el correo del usuario con el mensaje. Pon ahí un endpoint (Formspree, Basin o API propia) para recibirlo directo.

Imágenes: están en `public/images` (Pexels, libres para uso comercial, ya graduadas en frío o B/N, en WebP de hasta 1600 px). Sustitúyelas manteniendo el nombre o cambia las rutas en `images`, `areas[].image` y `team[].image`. Usa retratos reales del equipo antes de publicar.

## Páginas

`/`, `/areas`, `/areas/[slug]`, `/equipo`, `/equipo/[slug]`, `/despacho`, `/contacto`, `/aviso-de-privacidad`, 404 propio.

## Movimiento

- Lenis para scroll suave (`components/smooth-scroll.tsx`).
- Efectos en `components/motion/`:
  - `glass-flow`: vidrio estriado WebGL en el hero.
  - `staggered-text`: reveal por palabra de títulos gigantes.
  - `blur-highlight`: entrada con desenfoque y barrido de color en palabras clave (con modo `text`).
  - `scroll-mask`: interludio a sangre que se revela con el scroll (con props `inset` y `startOnEnter`).
- Propios: `ui/blinds.tsx` (persianas horizontales ligadas al scroll), `home/process.tsx` (pasos que se rellenan), `ui/dot-icon.tsx`, `ui/fit-text.tsx` (wordmark a todo el ancho).

Todo respeta `prefers-reduced-motion`.

## Efectos de movimiento

Los cuatro efectos de `components/motion/` no están en el repositorio público: pídelos a Somi y colócalos en esa carpeta con los mismos nombres antes de compilar (ver `components/motion/PENDIENTE.md`).

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/despacho-legal/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar, y el formulario de contacto no envía nada. Sin la variable sigue siendo una app Next normal.

## Deploy

`vercel` o importar el repo en Vercel. Antes de publicar: dominio en `brand.url`, agregar el dominio al kit de Adobe Fonts, y reemplazar todos los `[DATO]`.
