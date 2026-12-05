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
   **Head.** The favicon is the `#mk` mark inline in `<head>`; swap it for the client's. Point `og:url` and `og:image` at the client's domain (they point at the xl.somi.city preview).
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
- There's no contact form. The closing "Agenda una consulta", the footer "Suscríbete" and each event card open WhatsApp with a prefilled message (events use the event's name). The number is empty on purpose, so WhatsApp opens without a recipient: add the client's number after `wa.me/` (52 + 10 digits), or point the buttons at somi-forms.
- The search icon was removed (a one-page site has nothing to search). The events and news headers no longer have "Ver calendario" / "Ver todas" buttons, and news cards are not links: add them back only with real pages behind them.
- Once the page scrolls past the hero, the floating bar sits on a light band so its text stays readable over cards and photos.
- The service cards' bottom gradient is a little darker and their text is full white, so it reads at 4.5:1 or more over the lighter photos.

## Datos de ejemplo

Everything the preview shows is fictional sample data, marked in the code with `[DATO] ejemplo`: the event names, dates (Feb to Apr 2027), venues and hours, the three news items, the empty WhatsApp number and `privacidad@altiva.example`. The closing portrait carries an "Imagen de referencia" note because it is a stock model, not a member of the client's team. The footer's simplified privacy notice keeps three legal fields the buyer must fill (`[DATO: nombre o razón social]`, `[DATO: domicilio]`, `[DATO: enlace]` to the full notice). LinkedIn, Instagram and YouTube are plain text until the client has real profiles. Replace all of it before publishing.
