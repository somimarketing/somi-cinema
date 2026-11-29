# Nácar · plantilla de clínica dental y estética (Somi XL)

Sitio de una página para una clínica de odontología estética y cuidado facial. Dirección: porcelana cálida, olivo profundo y arcilla; Newsreader (serif de display, cursivas) con Inter. Motivo: el arco. La portada levanta un arco con la foto que se abre a pantalla completa con el scroll.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP ScrollTrigger · Lenis. Todo el código de animación es propio.

## Arrancar

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm run start -- -p 3420
```

Listo para Vercel, sin variables de entorno.

## Editar contenido

Todo vive en `content/site.config.ts`: marca, colores, WhatsApp (número y mensaje), navegación, portada, tratamientos (cada uno abre WhatsApp con su nombre prellenado), primera visita, clínica, equipo, testimonio, preguntas, cierre, pie de página legal y aviso de privacidad.

Todo lo marcado con **[DATO]** es un hecho de la clínica que se debe confirmar antes de publicar (ciudad, dirección, horario, número de WhatsApp, nombres y cédulas, responsable sanitario, aviso de publicidad COFEPRIS, testimonio real, costos). Si dejas un texto con [DATO], en pantalla se resalta en color para que no se escape; la vista de muestra ya no tiene ninguno.

Reglas de copy: es-MX, sin guiones largos, sin mayúsculas sostenidas, sin promesas de resultados médicos.

## Imágenes

`public/images/`: fotos libres de Pexels (crédito en `credit` de cada foto), graduadas en cálido. Las fotos de personas son de referencia: no presentarlas como el equipo ni como pacientes reales.

## Motion

- `components/sections/hero.tsx`: arco que se abre con scrub (escritorio), arco en flujo en móvil.
- `components/sections/treatments.tsx`: vista previa en arco que sigue al cursor y acordeón.
- `components/sections/visit.tsx`: pasos en horizontal con la sección fija (escritorio).
- `components/motion/`: `motion-director` (data-split, data-rise, data-fade, data-parallax, data-zoom), `split`, `scroll-lit`.
- `prefers-reduced-motion`: sin scroll suave ni escenas fijas; todo queda visible.

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del cliente: la ciudad, la dirección, el horario, el estacionamiento, las formas de pago, el enlace a mapas, el número de WhatsApp (vacío: los botones abren WhatsApp sin destinatario), el equipo (nombres, especialidades y cédulas, que dicen "ejemplo"), el testimonio (de muestra: usa uno real, con autorización por escrito), las respuestas sobre costos, pagos y edades, el contacto del pie, el responsable sanitario, el aviso de publicidad COFEPRIS y el aviso de privacidad completo. Ningún valor de ejemplo es real: ni nombres, ni precios, ni direcciones, ni teléfonos.

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/nacar/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal en `/`. Las fotos de `public/images/` están en WebP de hasta 1600 px por lado.
