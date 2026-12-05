# SOMI XL: the name, the design system and the artwork

## The name

The platform is **SOMI XL**, at **xl.somi.city**. XL stands for **Somi Extended
Library**, the name the horizontal lockup spells out in Segoe UI Light beside the mark. It was SOMI CINEMA, then SOMI FX
for a few hours, both on 28 Nov 2026.

**Cinema is now a workspace inside it**, the filmmaking one, and it keeps its name.
The platform serves more than one industry, each with its own workspace:

| Workspace | Industry |
| --- | --- |
| Cinema | Filmmaking |
| — | Photography |
| — | Advertising |
| — | Architecture |
| — | Interior design |
| — | Motion graphics |

A workspace is a presentation layer over the same 120 apps, grouped from the
`section` field in each `app.json`, exactly as upstream's menu already is. It is
never a fork of the catalogue and never a change to a manifest. That is phase 7.

### What was renamed, and what was not

Renamed: `<title>`, the favicon, the nav lockup, the `noscript` line, 28 interface
strings across English, Spanish and Russian, the compare view's result label, and
every mention in `SOMI.md`, `docs/somi/` and the tools.

**Not renamed, on purpose:**

- **`explore.made`**, "Made with Freefield". That gallery is one lab result per app
  from upstream's own GPU runs. SOMI XL did not make those images.
- **`how.ours`**, "quantized by Freefield". Upstream quantized the lite copies.

Both are provenance, not product identity, and changing either would be a false
claim. The MIT attribution in `LICENSE`, `README.md` and `SOMI.md` is untouched.

- **The repository and the local directory** are still `somi-cinema`. Renaming
  either would break a working installation for nothing. They stay until there is
  a reason that is not cosmetic.

## The design system

SOMI XL follows the **Somi UI Design System**, audited from
`somimarketing/somi-crm-pro` at commit `8cecd27`: the same tokens the Somi CRM and
the Client Portal run on. It is the master reference. **Where it and `SOMI.md`
disagree, it wins**, because it is read from a live codebase and `SOMI.md` is a
plan.

Everything lives in [`web/css/somi-xl.css`](../../web/css/somi-xl.css), loaded
after `app.css`, overriding upstream's token block from a file upstream does not
have. No Somi value is written at a call site, and `app.css` keeps upstream's own
values so a merge has nothing to fight.

### What it overruled

The first draft of `SOMI.md` got two things wrong. Both are corrected.

| It said | The design system says |
| --- | --- |
| Palette: old Midnight `#1C1C1A`, Pacific Blue, Coastal Mist, Sandstone, Sunset Signal | All five **retired, never use**. The foundation is Canvas, White, Stone, Midnight `#1C1C1C`, Graphite, Ink. |
| Inter is the self-hosted offline fallback | **Inter is forbidden by name**, and so is any self-hosted font file. |
| Headlines at weight 700 to 900 | Page titles are **Light**. Semibold and Bold are accents. |

`web/fonts/` is deleted and both `@font-face` rules are gone from `app.css`.

### The principles, as applied here

- **Black and white are permanent.** There is no mandatory accent colour.
- **Only two things are filled:** the action you want, and the action you cannot
  undo. Everything else is a chip. Upstream's acid-yellow accent is gone; on dark
  the primary action is white, on light it is Midnight.
- **The seven signature colours are artwork**, never a surface, a control fill or
  body text. Gradients, shaders and atmospheric backgrounds are welcome as
  artwork: `color-mix()` on the `--art-*` tokens over an Ink or Tinto base, slow
  ease-in-out loops, all stopped under reduced motion.
- **A ring only has to be seen.** Ember on dark, Chiltepín on light, and never a
  selection marker.
- **Geometry from the scale only:** 4px, 5px, 8px, 12px, 9999px.
- **Dark is relit, not inverted.** No `--art-*` value changes between themes.

### One deliberate deviation

The design system says always link the Adobe Fonts kit and never self-host. SOMI XL
links it, but **without blocking render**: `media="print"` until `onload`. A studio
bound to `127.0.0.1` must not wait on a CDN, and Windows resolves Segoe UI locally
anyway, so with the kit blocked the page is unchanged. No font file is committed.

## The artwork

The mark is **XL**: a solid arch split down the middle, with the X cut into the left
half and the L into the right. Delivered 28 Nov 2026 in two cuts and two inks.

| Asset | File | Where |
| --- | --- | --- |
| Mark, white | `web/brand/xl-main-blanco.svg` | the top bar and the passcode page, on the dark stage |
| Mark, Midnight | `web/brand/xl-main-midnight.svg` | the same, when the light stage lands |
| Icon cut, white and Midnight | `web/brand/xl-icono-{blanco,midnight}.svg` | the source of the favicon |
| Favicon | `web/brand/somi-xl-icon.svg` | the browser tab and the desktop-icon card |
| `somi` wordmark, white and black | `web/brand/somi-semibold-{blanco,negro}.svg` | anywhere the platform is not the subject |

**main and icono are the same mark with different cuts.** In a 205 by 110 unit
drawing, icono opens the cuts that form the X and the L by a few units. At reading
size the difference does not show. At favicon size it is the difference between an
X and a blot, which is why the favicon is built from icono and everything else uses
main.

All the delivered files are a single outlined path with a fixed fill, no scripts and
no external references. They are used as they are: the design system says never
recolour a letter, so the stage picks a file rather than filtering one.
`web/css/somi-xl.css` shows the white mark on dark and the Midnight one on light,
the pattern `BrandWordmark` already uses in the portal.

### The favicon is built, not drawn

The mark is 205 by 110, too wide for a square tab icon, and no square version came
with it. So `web/brand/somi-xl-icon.svg` takes the icono path unchanged and gives it
a square viewBox from its real extent, read straight off the path data: `x 0, y
14.74, w 205, h 95.26`. The square is the longer axis plus 12 per cent, centred.

A favicon sits on browser chrome that may be light or dark, so it carries its own
ground: the white mark on a Midnight square, corner radius 22 per cent of the side.
No path data was edited.

### Motion

Two build animations, delivered 28 Nov 2026. The horizontal one is the login intro:

| File | What it does | Length |
| --- | --- | ---: |
| `xl-marca-01-construccion.mp4` | The mark builds out of nothing in about 2 s, then holds | 3.6 s |
| `xl-horizontal-01-construccion.mp4` | The same build, then "Somi Extended Library" beside it | 3.8 s |

1920 by 1080, 30 fps, H.264, no audio, about 40 KB each. The light Canvas background
is baked into the frames, so they belong on the light stage.

**The login intro** plays `xl-horizontal-01-construccion.mp4` full screen before the
dark passcode card, then fades into it. Decisions behind it, all in
`server/somi-door.ts`:

- **Once per browser.** A `localStorage` flag means returning clients go straight to
  the card. A wrong code reloads the page, and the intro does not replay.
- **Never a wall.** Skipped for `prefers-reduced-motion`, on any click or key, if the
  video cannot play, and after 6 s whatever happens. The card is `inert` while it
  plays and takes the focus when it ends.
- **No visible edge.** The screen around the video takes its colour from the decoded
  first frame in the browser showing it, because browsers convert video colour a
  shade differently: Chrome draws the encoded `246, 244, 240` as `247, 246, 241`.
- **Inlined, as a Blob.** The guard closes `/brand` until the passcode is given, so the
  video travels inside the page and is handed to `<video>` as a Blob URL; Safari will
  not play an MP4 from a `data:` URL. The page is about 104 KB with it.

### Sizes in use

| Place | Height |
| --- | ---: |
| Top bar | 26px |
| Passcode page | 44px |
| Desktop-icon card | 34px square |

26px in the top bar because that is the mark upstream drew in the same slot. The
cuts in main are a few units wide in a 205 unit mark, so it should not go much
smaller than that anywhere but the favicon.

### The earlier lockup

For a few hours on 28 Nov the platform was SOMI FX, with a lockup of Somito and a
lowercase fx. Those files are removed from `web/brand` and remain in git history. The
`somi` wordmark files from the same delivery stay, because the Somi name still needs
a mark wherever the platform is not the subject.
