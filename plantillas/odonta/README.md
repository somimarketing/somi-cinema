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

Photos: Pexels (free for commercial use, no attribution required).
