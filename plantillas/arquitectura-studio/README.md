# Plantilla: estudio de arquitectura

Sitio editorial para estudios de arquitectura e interiores. Next.js (App Router) + Tailwind CSS v4 + TypeScript, listo para Vercel.

## Correr en local

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start   # producción
```

## Convertirla en el sitio de un cliente

Todo el contenido vive en **`content/site.config.ts`**. No hace falta tocar componentes.

1. **Busca `[DATO]`** en el archivo y reemplaza cada uno con información real del cliente (nombre, años, dirección, teléfono, equipo, prensa, ubicación y superficie de cada proyecto). Nunca inventes cifras ni nombres.
2. **Marca:** `brand.name` y `brand.suffix` forman el logotipo de texto (el sufijo va en itálica serif).
3. **Colores:** `colors` (fondo, tinta, piedra, líneas y un acento mínimo). Se inyectan como variables CSS.
4. **Tipografías:** `fonts.kitUrl` acepta un kit de Adobe Fonts o una URL de Google Fonts. Cambia `display`, `text` y `serif` por las familias del kit.
5. **Proyectos:** cada objeto en `projects` crea su tarjeta en la portada y su página en `/proyectos/<slug>`. `emphasis` marca la palabra del título que va en itálica.
6. **Caso destacado:** `featured.slug` elige qué proyecto aparece en la franja horizontal.
7. **Imágenes:** pon los archivos en `public/images/` y usa `/images/archivo.webp`, o usa URLs remotas (ya están permitidas `images.unsplash.com` y `plus.unsplash.com`). Para otro dominio remoto, agrégalo en `next.config.ts > images.remotePatterns`. Indica siempre `width` y `height` reales y un `alt` descriptivo.
8. **Títulos con énfasis:** en `hero.title`, `work.title`, `services.title`, etc., envuelve una palabra en `*asteriscos*` para mostrarla en itálica serif.

Las fotos incluidas son de Pexels (libres para uso comercial, crédito en `credit`), en WebP de hasta 1600 px. Sustitúyelas por fotografía del cliente antes de publicar.

## Estructura

```
content/site.config.ts      Contenido editable (único archivo a modificar)
app/page.tsx                Portada (orden de secciones)
app/proyectos/[slug]/       Página de proyecto generada desde el config
components/sections/        Secciones de la portada
components/motion/          Efectos de movimiento propios de Somi (palabras-mascara, lectura-scroll, cinta-velocidad)
scripts/shoot.py            Capturas de QA con Playwright (escritorio 1440 y móvil 390)
```

## Movimiento

- Scroll suave con **Lenis**, conectado a **GSAP ScrollTrigger**.
- Titulares revelados palabra por palabra (**MaskedWords**), manifiesto que se ilumina con el scroll (**ScrollReading**), franja de servicios que reacciona a la velocidad del scroll (**VelocityRibbon**), caso destacado fijado con desplazamiento horizontal y parallax en imágenes.
- Con `prefers-reduced-motion` todo se muestra en su estado final, sin scroll suave.

## Efectos de movimiento

`components/motion/` tiene los tres efectos, escritos por Somi con GSAP (SplitText y ScrollTrigger) y JavaScript propio:

- `palabras-mascara.tsx` (**MaskedWords**): cada palabra sube desde detrás de una máscara, al cargar o al entrar en pantalla.
- `lectura-scroll.tsx` (**ScrollReading**): el texto pasa de tenue a pleno, palabra por palabra, al ritmo del scroll.
- `cinta-velocidad.tsx` (**VelocityRibbon**): una línea que se desliza sin fin y acelera con la velocidad del scroll.

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/arquitectura-studio/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal.

## Publicar

Conecta la carpeta a un proyecto de Vercel (`vercel` o desde GitHub). No requiere variables de entorno para funcionar.
