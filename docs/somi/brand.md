# SOMI FX: the name, the design system, and what is missing

## The name

The platform is **SOMI FX**. It was SOMI CINEMA until 28 Nov 2026.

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
  from upstream's own GPU runs. SOMI FX did not make those images.
- **`how.ours`**, "quantized by Freefield". Upstream quantized the lite copies.

Both are provenance, not product identity, and changing either would be a false
claim. The MIT attribution in `LICENSE`, `README.md` and `SOMI.md` is untouched.

- **The repository and the local directory** are still `somi-cinema`. Renaming
  either would break a working installation for nothing. They stay until there is
  a reason that is not cosmetic.

## The design system

SOMI FX follows the **Somi UI Design System**, audited from
`somimarketing/somi-crm-pro` at commit `8cecd27`: the same tokens the Somi CRM and
the Client Portal run on. It is the master reference. **Where it and `SOMI.md`
disagree, it wins**, because it is read from a live codebase and `SOMI.md` is a
plan.

Everything lives in [`web/css/somi-fx.css`](../../web/css/somi-fx.css), loaded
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

The design system says always link the Adobe Fonts kit and never self-host. SOMI FX
links it, but **without blocking render**: `media="print"` until `onload`. A studio
bound to `127.0.0.1` must not wait on a CDN, and Windows resolves Segoe UI locally
anyway, so with the kit blocked the page is unchanged. No font file is committed.

## The artwork

Delivered 28 Nov 2026 and wired in. The type-only stand-in is gone; nothing in the
identity is approximated any more.

| Asset | File | Where |
| --- | --- | --- |
| Lockup, white | `web/brand/somi-fx-4-combinada-blanco.svg` | the top bar, on the dark stage |
| Lockup, black | `web/brand/somi-fx-4-combinada-negro.svg` | the same, when the light stage lands |
| `somi` wordmark, white and black | `web/brand/somi-semibold-{blanco,negro}.svg` | anywhere the platform is not the subject |
| Somito, squared | `web/brand/somi-fx-icon.svg` | the favicon and the desktop-icon card |

All four delivered files are outlined paths with fixed fills, no scripts and no
external references. They are used as they are: the design system says never
recolour a letter or the i-dot, so the stage picks a file rather than filtering
one. `web/css/somi-fx.css` shows the white lockup on dark and the black one on
light, which is the pattern `BrandWordmark` already uses in the portal.

### The favicon is built, not drawn

The delivered lockup is 1121 by 595, which is wrong for a square icon, and no
Somito-only file came with it. So `web/brand/somi-fx-icon.svg` takes the lockup's
**first path, which is Somito**, unchanged, and gives it a square viewBox computed
from its real bounding box: `getBBox()` in the browser returned `x 7.2, y 16.6,
w 153.9, h 174.4`, which through the path's own `matrix(2.72089 0 0 2.72089
88.682 163.333)` is `x 108.3, y 208.5, w 418.7, h 474.5` in user space. The square
is the taller axis plus 14 per cent of clear space, centred.

No path data was edited. A favicon sits on browser chrome that may be light or
dark, so it carries its own ground: white Somito on a Midnight square, corner
radius 22 per cent of the side.

Regenerate it from the lockup at any time; the arithmetic is in the commit that
added it.

### Sizes in use

| Place | Height |
| --- | ---: |
| Top bar lockup | 26px |
| Desktop-icon card | 34px square |

26px because that is the mark upstream drew in the same slot, and because below
about 20px Somito's ears and eyes close up.
