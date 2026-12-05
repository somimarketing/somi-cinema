# Agente IA · plantilla Somi XL (Sitios)

Página de producto para vender un agente de IA de WhatsApp y voz 24/7 a negocios.
Next.js (App Router) + Tailwind v4 + TypeScript. Motion: GSAP, Lenis, Motion y un shader WebGL propio (orbe del agente). Sin librerías de componentes de terceros.

## Editar
Todo el contenido vive en `content/site.config.ts`: textos, guion del chat, transcripción de voz, casos, planes, FAQ, colores, tipografías, enlaces e imágenes.
Reemplaza cada `[DATO]` con información confirmada del cliente. No publiques precios, cifras, integraciones o testimonios sin confirmar.

Marcado: `*texto*` = itálica con serifa, `**texto**` = color de señal.

## Correr
```
npm install
npm run dev -- -p 3440
npm run build
```

## Componentes propios
- `components/agent-orb.tsx`: orbe WebGL (fbm deformado, fresnel, halo). `energy` 0 a 1 lo enciende cuando el agente habla. Póster estático si no hay WebGL; respeta reduced motion; se pausa fuera de pantalla.
- `components/chat-demo.tsx`: conversación en vivo con indicador de escritura; enciende el orbe del hero.
- `components/voice.tsx`: transcripción tipo karaoke sincronizada con el orbe.
- `components/rise-heading.tsx`: encabezados palabra por palabra (texto completo accesible).
- `components/manifesto.tsx`: texto que se enciende con el scroll (GSAP ScrollTrigger).

## Fotos
Pexels (licencia libre), créditos en el config: Basith Nazeer, Pavel Danilyuk, Littlehampton Bricks, 小和尚 温柔的, Warren Yip.

## Fuentes
Kit de Adobe `yxy1zur` (Neue Haas Grotesk, Bookmania). Autoriza el dominio final en el kit; si no, entran Inter, Newsreader y Geist Mono (next/font).

## Datos de ejemplo

Para que la vista de muestra no enseñe huecos, cada `[DATO]` de `content/site.config.ts` lleva un valor de ejemplo ficticio, marcado en el código con el comentario `// [DATO] ejemplo`. Antes de publicar, busca `[DATO] ejemplo` y cambia cada valor por el dato real del cliente: el nombre de la marca ("Velador" es inventado), la URL, el correo, Instagram, el enlace de WhatsApp para probar el agente, la razón social, los precios y límites de cada plan, las condiciones, el tiempo de puesta en marcha, las horas de los guiones, cuatro respuestas de las preguntas frecuentes y el aviso de privacidad (`privacyPage`, que se ve en `/aviso-de-privacidad`). Ningún valor de ejemplo es real: ni nombres, ni precios, ni direcciones, ni teléfonos.

- **Agendar demo** (`brand.booking`) abre WhatsApp con el mensaje "Hola, quiero agendar una demo de Velador." y sin número. Pon tu enlace de agenda (Calendly, Cal.com) o tu número (`https://wa.me/52XXXXXXXXXX?text=...`).
- **Instagram** va vacío (`brand.instagram: ""`) y en el pie se ve como texto; pon la URL para que sea enlace.
- **El agente dice que es IA:** en cada guion su primer mensaje lo presenta como "asistente con IA" del negocio, y en la llamada avisa además que se graba. Mantén eso en el agente real y en los guiones que escribas.
- **Datos de salud:** en el guion de citas el agente comparte el aviso de privacidad del consultorio antes de pedir el nombre. Un consultorio real necesita su aviso y el consentimiento expreso para datos de salud (LFPDPPP art. 8).

## Fuente de la vista

La vista de muestra usa el kit de Adobe Fonts `yxy1zur`. Ese kit está a nombre de la cuenta de Santy y su licencia cubre solo sus dominios autorizados: no viene con la compra. Antes de publicar, pon tu propio kit en `content/site.config.ts > theme.fonts.adobeKitCss`, o quita el kit y deja que entren los respaldos libres (Inter, Newsreader y Geist Mono, con `next/font`).

## Vista estática

Para exportar una vista estática servida bajo `/plantillas/agente-ia/`:

```bash
SOMI_VISTA=1 npm run build   # deja el sitio en out/
```

Con `SOMI_VISTA=1` la app usa `output: "export"`, `basePath`, `trailingSlash` e imágenes sin optimizar. Sin la variable sigue siendo una app Next normal en `/`. Las fotos de `public/images/` están en WebP de hasta 1600 px por lado.
