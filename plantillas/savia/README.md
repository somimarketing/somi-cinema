# Savia · Food intelligence template

Recreated from a screen recording of a food-intelligence site (Nov 2026). Layout and motion only, no code or branding copied.
Static site: `index.html` + `img/`. No build step, no libraries. All animation is hand-written CSS and JavaScript.

## Effects
- **Hero focus-in**: on load the photo goes from blur 28px, 55% brightness and 112% scale to sharp over 2.2s (eased in JS). Headline words blur in one after another. On scroll the content drifts up and fades while the mist rises.
- **Blur-in reveals**: opacity, blur and a small rise, triggered by IntersectionObserver with per-element delays.
- **Generated paragraph**: words light up from 14% opacity and a slight blur as the paragraph crosses the viewport.
- **Search field**: typing loop through ingredient names.
- **Nutrition gauge and fiber ring**: SVG arcs drawn with stroke-dashoffset, with numbers counting up when the card enters.
- **Smarter section**: a 230vh section with a sticky stage. The photo opens from an inset rounded clip-path to full bleed, then two data cards rise over it.
- **Closing card**: slow animated sheen behind the title.
- Respects reduced motion.

## Customize
- Colors: `:root` (`--gold` second-line color, `--dark` hero, `--cream` page). Fonts: Instrument Serif (Google Fonts) and Segoe UI.
- Copy in the HTML. Brand names in the `brands` list. Typing words in `words`.
- Images in `img/` (same names): `pear.webp` hero (1600×900), `orange`, `nutri`, `beach` (1600×900), `kale`, `pear-sm`, `bento-*`, `team-1..3`. The sample testimonials show initials (`.ini`), not photos: `t-1` and `t-2` stay in `img/` but are no longer used, because a stock face over a quote implies endorsement. With a real testimonial and the person's written consent, put their photo back.
- Testimonials, figures and team are sample content. Replace before launch and remove the footer note.
- Health legends: fill every `[DATO: ...]` in the team cards (title and institution, cédula profesional, cédula de especialidad), in the footer (aviso or permiso de publicidad COFEPRIS) and in the simplified privacy notice (`#aviso`: responsable, domicilio, link to the full notice) with the client's real data. Real testimonials need the person's written consent.
- Contact: "Pide tu acceso" in the closing card opens WhatsApp with a prefilled message; "Empieza ahora" and "Comenzar" lead to that card. The team cards' "Correo" links go to sample `.example` addresses; there are no LinkedIn links until the client has real profiles.
- Small gold text (the team roles) uses `--gold-t` (`#886733`, 4.6:1 on cream); `--gold` stays on the large headlines.

## Datos de ejemplo

Everything on the preview is fictional and marked: the brand strip, the testimonials ("Testimonio de muestra"), the 50,000+ figure ("Cifra de ejemplo"), the nutrition index ("Índice nutricional de ejemplo"; the kcal, vitamin C, fibre and sugar values are USDA figures for one medium orange), the team ("Personas de referencia": sample names and stock models), the empty WhatsApp number (WhatsApp opens without a recipient; add the client's after `wa.me/`, 52 + 10 digits) and the `.example` addresses. Each is marked `[DATO] ejemplo` in the code where it is set. Legal fields the client must fill stay visible as `[DATO: ...]` only in the fine print.
- `og:image` points to the Somi XL preview (`https://xl.somi.city/plantillas/savia/...`); change it to the client's own domain.

Photos: Pexels (free for commercial use, no attribution required). The hero pear was extended on both sides; the silhouette photo was color-graded toward amber.
