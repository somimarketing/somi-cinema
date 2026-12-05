# Odonta · Dental clinic template

Recreated from a screen recording of a dental-tech site (Nov 2026). Layout and motion only, no code or branding copied.
Static site: `index.html` + `img/`. No build step, no libraries. All animation is hand-written CSS and JavaScript.

## Effects
- **Intro loader**: pure CSS keyframe timeline. Icons (arrow ring, pill, text, tooth) move, collapse into the tooth mark, the wordmark fades in, then the overlay fades with a blur.
- **Advantages stack**: a 420vh section with a sticky 100vh stage. Scroll progress drives each card: the front card flies up and out with rotation, the next one rotates and scales forward. The counter shows 01 to 04.
- **Statement**: each line sits in an overflow mask and slides up on reveal. Inline chips, photo and avatars pop in with a spring curve. Lines drift sideways in opposite directions with scroll.
- **Services**: two columns, duplicated content, looped with the Web Animations API in opposite directions. Scroll speed raises the playback rate, which eases back when scrolling stops.
- **Menu**: full-screen overlay revealed with an expanding circular clip-path.
- Respects reduced motion (intro skipped, everything static).

## Customize
- Colors: `:root` (`--or` accent, pastel card colors). Font: Jost from Google Fonts (`--font`).
- Copy in the HTML. Service cards live in the `services` list in the script.
- Images in `img/` (same names): `adv-1..4` stack portraits (3:4), `s-1..12` service cards (4:5), `face`, `av-1..3`, `video`.
- Remove the "Plantilla de muestra" line in the footer.
- Fill every `[DATO]` in the legal block above it (`.legal`, `#aviso`): responsable sanitario with título, institution and cédula profesional; the Céd. Esp. line for each specialty the site names (ortodoncia here); the COFEPRIS number (aviso for a solo dentist, permiso for a clinic or anything aesthetic, such as blanqueamiento); and the simplified privacy notice with the link to the full one. Never publish with a `[DATO]` left. Rules: Somi's `xl-cumplimiento-publicidad-mx`.
- Head: the favicon is the tooth mark inline; point `og:url` and `og:image` at the client's domain.
- Buttons: "Agenda tu cita" (services), "Agendar" (closing), the footer's WhatsApp and every service card open WhatsApp with a prefilled message (cards send the service name). "Accesos rápidos" opens the menu. There is no app, so the template no longer offers one; add "Descarga la app" back only with real store links.
- Accent: `--or` stays on the logo, dots and icons. Buttons with white text use `--or-btn` (`#D4401D`, 4.6:1 with white) and `--or-btn-h` on hover.

## Datos de ejemplo

The preview shows fictional sample values, marked in the code with `[DATO] ejemplo`: the empty WhatsApp number (WhatsApp opens without a recipient; add the clinic's after `wa.me/`, 52 + 10 digits), the phone `55 0000 0000`, `hola@odonta.example` and `privacidad@odonta.example`. The legal fine print keeps the fields only the clinic can fill, written as `[DATO: ...]`: responsable sanitario (name, título, institution, Céd. Prof.), the orthodontist's Céd. Esp., the COFEPRIS aviso or permiso number, the privacy notice's responsable and domicilio, and the link to the full notice. The people in the photos are models, not patients, as the footer says.

Photos: Pexels (free for commercial use, no attribution required).
