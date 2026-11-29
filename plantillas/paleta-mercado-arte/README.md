# Paleta · Art marketplace template

Structure based on the "Pallet Ross" art marketplace concept (screen recording, Nov 2026). Layout and motion only, no code or branding copied.
Static site: `index.html` plus `img/`. No build step, no libraries.

## Customize
1. **Colors**: `:root` at the top of `<style>` (`--orange` accent, `--wine` headline line, `--lime` closing band, `--blue`/`--mint` bubbles, `--bg` wall gray).
2. **Font**: `--font` (Segoe UI by default). Swap the stylesheet link in `<head>` for the client's font.
3. **Logo**: `#logo` symbol in the SVG sprite at the top of `<body>` and the word `paleta` in the nav and footer.
4. **Copy**: in the HTML, in page order. Lists live in the script: fan images, showcase cluster, gallery names (`brands`), category tags (`tags`), tab sets (`sets`), carousel (`mk`), dock, portrait wall (`pics`), lime band text (`bandHTML`).
5. **Photos**: replace files in `img/` with the same names.
   - `fan-1..9` hero fan (3:4) · `show-1..6` showcase cluster (4:5) · `gateway.webp` and `orange.webp` wide cards (1600×733)
   - `col-1..6` / `art-1..6` tab panels (4:5) · `av-1..26` community avatars (square) · `story-1..3` story cards
   - `mk-1..6` carousel (square) · `featured.webp` featured artist (3:4)
6. **Footer**: remove the "Plantilla de muestra" line.

## Motion (all plain JS, respects reduced motion)
Hero fan opens on load · showcase cards slide in · gateway and orange cards expand to full width on scroll · gallery names marquee · statement words fill in on scroll · avatar rows drift · portrait wall columns parallax · per-character headline fade.

## Photos
All from Pexels (free for commercial use, no attribution required). The two wide orange images were extended on the sides from Pexels 6923269 and 18506001.
