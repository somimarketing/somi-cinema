# Altiva · Corporate template

Structure based on baselarea.swiss (layout only, no code or branding copied). Built Nov 2026.
Static site: one `index.html` plus an `img/` folder. No build step, no libraries.

## Files

- `index.html`: the whole site (HTML, CSS and JS in one file)
- `img/`: 13 Pexels photos. Replace a file with the same name and the site picks it up.

## Make a client version

1. Duplicate this folder and rename it for the client (for example `cliente-site`).
2. **Colors and fonts.** Edit `:root` at the top of `<style>`:
   - `--light`: main accent (hero button, logo mark, closing panel)
   - `--amber`: logo mark on white
   - `--brick`: tags, map pin and clock icons
   - `--ink`: text, dark buttons, footer
   - `--display`: headline font. `--text`: body font.
   - Swap the Google Fonts `<link>` in `<head>` for the client's font, or their Adobe Fonts kit.
3. **Hero ribbon.** The orange line in the hero is `#ribbon` in the hero's SVG, drawn in the photo's own pixels (viewBox 2000×1668). A new photo needs a new path, plus the `#railing` and `#inside` shapes that let it pass behind the railing and fade into the open floor. Phones use the shorter `phone` path in the script.
4. **Logo.** Replace the word `altiva` in the nav (`.logo`) and the `#mk` symbol (the stepped line) with the client's SVG. `#mk` also appears in the hero headline and on the service cards.
5. **Copy.** All text is in the HTML, in page order. Events and news are the two lists at the top of `<script>` (`events`, `news`).
6. **Hero clock.** Shows Hermosillo time. Change `timeZone` in the script and the text under it, or delete the `.clock` block.
7. **Photos.** Replace the files in `img/` (table below). Keep the names. Use similar proportions.
8. **Footer.** Delete the "Plantilla de muestra" line.
9. **Before delivery.** No em dashes. Run the Somi no-go scan.

## Image map

| File | Section | Size | Pexels ID |
|---|---|---|---|
| hero.webp | Hero (a 2000×1668 picture: the ribbon's path and the railing cut-out are drawn on its pixels) | 2000×1668 | owner's photo, licence to confirm |
| card-instalate.webp | Card 1 | 1000×563 | 36712901 |
| card-arranca.webp | Card 2 | 1000×667 | 3153207 |
| card-escala.webp | Card 3 | 1000×665 | 32845683 |
| media-ventaja.webp | Image and text row 1 | 1400×788 | 36733315 |
| media-sonora.webp | Image and text row 2 | 1400×1050 | 39269912 |
| evento-1/2/3.webp | Events | 900×600 | 6703915, 21335291, 9275222 |
| nota-1/2/3.webp | News | 900×600 | 7180965, 8112160, 7698712 |
| cta.webp | Closing panel | 1200×801 | 8815882 |

Photo page: `https://www.pexels.com/photo/<ID>/`. Pexels license: free for commercial use, no attribution required.

## Publish

- **Quick demo:** the Claude preview link (Share button on the artifact page).
- **Somi standard:** GitHub repo `somimarketing/<cliente>-site` → Vercel project → client domain or `<cliente>.somi.city`.
- **Anywhere else:** any static host works (Vercel, Netlify, cPanel). Upload the folder as is.

## Notes

- Segoe UI loads from Adobe kit `mwl5cya` only on domains the kit allows. Elsewhere it falls back to local Segoe UI on Windows, or the system font on other devices.
- The text effect (per-character fade) and the progressive blur on the cards are plain JS at the bottom of the file.
- There's no contact form. "Agenda una consulta" links to `#contacto`. Connect it to WhatsApp or somi-forms per client.
