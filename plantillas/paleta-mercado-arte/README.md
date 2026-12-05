# Paleta · Art marketplace template

Structure based on the "Pallet Ross" art marketplace concept (screen recording, Nov 2026). Layout and motion only, no code or branding copied.
Static site: `index.html` plus `img/`. No build step, no libraries.

## Customize
1. **Colors**: `:root` at the top of `<style>` (`--orange` accent, `--wine` headline line, `--lime` closing band, `--blue`/`--mint` bubbles, `--bg` wall gray).
2. **Font**: `--font` (Segoe UI by default). Swap the stylesheet link in `<head>` for the client's font.
3. **Logo**: `#logo` symbol in the SVG sprite at the top of `<body>` and the word `paleta` in the nav and footer.
4. **Copy**: in the HTML, in page order. Lists live in the script: fan images, showcase cluster, gallery names (`brands`), category tags (`tags`), tab sets (`sets`), carousel (`mk`), dock, portrait wall (`pics`), lime band text (`bandHTML`).
5. **Photos**: replace files in `img/` with the same names.
   - Hero fan (3:4): the list `fanImgs` · showcase cluster (4:5): `clImgs` · `gateway.webp` and `orange.webp` wide cards (1600×733)
   - `col-1..6` / `art-1..6` tab panels (4:5) · `av-1..26` community avatars (square) · story cards: `mk-2`, `story-3`, `show-4`
   - `mk-1..6` carousel (square) · `featured.webp` featured artist (3:4)
6. **Footer**: remove the "Plantilla de muestra" line. Names, handles, galleries, profile numbers and prices are samples: use the client's real ones or remove them, and drop "Nombres de ejemplo" from the galleries line.
7. **Membership terms** (`#terminos`): replace the sample charge day, the renewal notice (at least 5 days) and where to cancel with the client's, and confirm the prices are final totals with IVA (LFPC art. 7 Bis and 76 Bis). Recompute the "Ahorra" percentages when prices change (round down).
9. **Contact**: "Elegir plan", "Aparta tu lugar", each artwork in the carousel and the footer's WhatsApp open WhatsApp with a prefilled message. The number is empty on purpose (WhatsApp opens without a recipient): add the client's after `wa.me/` (52 + 10 digits). The account icon leads to membership; there is no search on a one-page site.
10. **Privacy**: fill the `[DATO: ...]` fields of the simplified notice in the footer (`#aviso`): responsable, domicilio and the link to the full notice.
8. **Head**: the favicon is the `#logo` mark inline; point `og:url` and `og:image` at the client's domain.

## Motion (all plain JS, respects reduced motion)
Hero fan opens on load · showcase cards slide in · gateway and orange cards expand to full width on scroll · gallery names marquee · statement words fill in on scroll · avatar rows drift · portrait wall columns parallax · per-character headline fade.

## Datos de ejemplo

Everything on the preview is fictional and marked as such: names, @handles, galleries ("Galerías de ejemplo"), the profile numbers in the phone mock-up ("Perfil y cifras de ejemplo"), prices, the renewal terms, `hola@paleta.example`, `privacidad@paleta.example` and the empty WhatsApp number (each marked `[DATO] ejemplo` in the code). The portraits named as people (the gateway card, the featured artist) carry "Persona de referencia", and the community rows carry "Personas de referencia": they are Pexels models, not members. "Recomendado" replaces "Popular" on the quarterly plan, because popularity is a claim the client would need data for.

## Photos
All from Pexels (free for commercial use, no attribution required). The two wide orange images were extended on the sides from Pexels 6923269 and 18506001.

Not shown anymore (4 Dec 2026): `fan-1`, `fan-5`, `fan-8`, `story-1`, `story-2` and `show-6` show other people's street art, murals and posters (one is a "Make Art Not War"-style poster). The photo licence does not cover the artists' rights, and the page presented them as works by Paleta artists. They stay in `img/` so the change can be undone, but nothing references them: `col-4`, `col-6` and `col-3` take their places in the hero fan, `col-1` in the showcase cluster, `mk-6` in the portrait wall, and `mk-2` and `show-4` in the two story cards.
