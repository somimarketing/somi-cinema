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
- Images in `img/` (same names): `pear.webp` hero (1600×900), `orange`, `nutri`, `beach` (1600×900), `kale`, `pear-sm`, `bento-*`, `t-1/2` testimonials, `team-1..3`.
- Testimonials, figures and team are sample content. Replace before launch and remove the footer note.

Photos: Pexels (free for commercial use, no attribution required). The hero pear was extended on both sides; the silhouette photo was color-graded toward amber.
