# SOMI XL

SOMI XL is Somi's creative production platform for image, video, audio and VFX,
built on [Freefield](https://github.com/neuregex/freefield) by Sammir Femat
(neuregex), which rebuilds Higgsfield's creative apps on ComfyUI and open-weights
models.

The platform serves more than one industry: filmmaking, photography, advertising,
architecture, interior design and motion graphics. Each gets a workspace, which is
a presentation layer over the same catalogue, never a fork of it.

**Cinema is one of those workspaces, not the platform.** It is the filmmaking
workspace, and it keeps its name. The platform is SOMI XL, at xl.somi.city. It was
named SOMI CINEMA, then briefly SOMI FX, before settling on XL. The repository and the
local directory are still called `somi-cinema`; renaming either one would break a
working installation for nothing, so they stay until there is a reason.

This file is the decision record. Read it before changing anything. The reference
documents are in [`docs/somi/`](docs/somi/).

| Document | What it holds |
| --- | --- |
| [`docs/somi/audit.md`](docs/somi/audit.md) | The upstream architecture, as audited |
| [`docs/somi/hardware.md`](docs/somi/hardware.md) | Which app runs locally, which needs cloud, measured |
| [`docs/somi/licences.md`](docs/somi/licences.md) | Commercial-use status, app by app |
| [`docs/somi/upstream.md`](docs/somi/upstream.md) | How to take upstream changes without losing ours |
| [`docs/somi/workstation.md`](docs/somi/workstation.md) | The workstation as actually read, 28 Nov 2026 |
| [`docs/somi/local-models.md`](docs/somi/local-models.md) | Which models are already here and what they unlock |
| [`docs/somi/brand.md`](docs/somi/brand.md) | SOMI XL naming, the design system and the artwork |
| [`docs/somi/measured-3060.md`](docs/somi/measured-3060.md) | What the real RTX 3060 does, run by run |
| [`docs/somi/hosting.md`](docs/somi/hosting.md) | Going live at xl.somi.city: the decision, the cost, every step |
| [`docs/somi/accounts.md`](docs/somi/accounts.md) | Client accounts on Supabase Auth: how they work, every setup step |

## What this is not

It is not a rewrite. Upstream has 120 working apps, a manifest format, a VRAM
map, a lab with measured GPU runs, a Modal backend, Docker pods and CI. All of it
stays. We add a brand, a hybrid local and cloud mode, Spanish, and Somi's own
tools.

## Decisions

### Licence and attribution

Upstream is MIT, copyright 2026 Sammir Femat (neuregex). `LICENSE` is unchanged
and stays unchanged. Every derived file keeps the notice. Model weights are not
in this repository and keep their own licences, declared per model in each
`app.json`. Three apps are blocked or unclear for client work; see
[`docs/somi/licences.md`](docs/somi/licences.md).

### Hardware

One workstation: RTX 3060 12 GB, Ryzen 5 5600X, 32 GB RAM, Windows. No hardware
purchase. Read on 28 Nov 2026 and confirmed exactly as assumed:
[`docs/somi/workstation.md`](docs/somi/workstation.md).

**The studio lives on `C:`, the NVMe SSD.** Three drives report as fixed local
disks and only two are: `D:` is a 5400 rpm SATA HDD and `G:` is Google Drive. 38
apps page weights to disk during a run, so the clone, the models and the pagefile
all stay on the SSD. `D:` is cold storage. `G:` is not storage at all.

**The pagefile needs no change.** It is already 56 GB, system-managed, on `C:`.
With 32 GB of RAM that commits 88 GB, and the heaviest measured app peaks at
49.2 GB. Phase 3 therefore needs no Windows setting change, which removes the one
approval that was expected to block it.

VRAM is not the limit. No app measured above 13.4 GB of VRAM at the 12 GB cap.
RAM is where the pressure lands, because offloaded weights live there. But running
out of RAM is not failing: upstream's `docs/vram-map.md` says an app that does not
fit "runs, slower", and Windows pages whatever exceeds physical RAM to the SSD.

**118 of the 120 apps run on this machine.** Only `motion-transfer` and
`upscale-video` fail at 12 GB, and both are measured failures to retune, not
verdicts. Four tiers, in [`docs/somi/hardware.md`](docs/somi/hardware.md):

| Tier | Apps | What happens |
| --- | ---: | --- |
| in VRAM | 64 | The largest step fits in the card. Fast. |
| RAM offload | 16 | Weights move between RAM and the card each step. Slower. |
| pagefile | 38 | RAM peak above 26 GB. Windows pages to the SSD. Much slower. |
| fails | 2 | Did not finish at 12 GB in any version. |

So cloud is a choice about time, not about capability. That is the whole basis of
the Local and Cloud selector: it shows the local time and the cloud cost, and the
operator picks.

Every verdict comes from `docs/vram-measured.json`, the lab's runs with ComfyUI's
memory capped to 12 GB. Never classify an app from the weight-size estimates in
`docs/vram-map.json`: against the measured apps they run 4 to 8 GB high on RAM.

A correction worth remembering. The first pass of this audit called 40 apps
"cloud only" because their measured RAM peak was above 32 GB. That was wrong. The
lab's `ok: true` means the run finished. `h3-video` lite finished at the 12 GB cap
in 89 seconds using 49.2 GB of RAM, and the operator has since generated a
five second MiniMax H3 clip on this machine in ComfyUI, which is the same thing
observed twice.

### Cloud provider

**Modal is Cloud Mode.** It bills per second of work, scales to zero after the
last request, and keeps models in a persistent volume. Auto-shutdown is therefore
already built and costs nothing to add.

The idle wait was upstream's fixed 10 minutes. It is now `FREEFIELD_SCALEDOWN`,
read at deploy time with 600 as the default, and SOMI XL deploys with 60. With
clips arriving one at a time through the day, about 80 per cent of the bill was
that idle window: roughly 122 USD a month against 34 for the same ten clips a day.

**Clients reach it at xl.somi.city through a Vercel rewrite**, because Modal's own
custom domains need its 250 USD Team plan and Somi is already on Vercel Pro. The
reasoning, the costs and the steps are in [`docs/somi/hosting.md`](docs/somi/hosting.md).

RunPod and Vast.ai stay supported and documented for long batch sessions, where
an hourly rate on a busy pod beats per-second billing. They have no
auto-shutdown. We build an idle watchdog for them only if they get used.

Measured cloud cost is small: one run of all 40 cloud apps is 65.7 minutes of GPU
time, about 2.14 US dollars at the L40S rate upstream quotes. A single LTX-2.5
video clip is about 5 cents. Idle pod time, not GPU seconds, is the cost risk.

### Accounts

**State: live since 29 Nov 2026** (PR #5, deployed with the owner's approval,
`FREEFIELD_MAX_RUNS_PER_DAY=15` and `FREEFIELD_LITE=1`). The passcode no longer
opens xl.somi.city. Not yet confirmed by a real sign-in: the owner's first Google
and email sign-ins, and making that account admin (`docs/somi/accounts.md`).

**xl.somi.city has accounts, not a passcode.** Each client signs in with Google
or a magic link by email, through Supabase Auth, and has their own history and
their own runs a day (`XL_RUNS_PER_DAY`, 5 if unset). Somi's account is the
admin: no daily limit, every client's runs and the day's usage. The admin flag is
`app_metadata.xl_admin`, inside the token Supabase signs, so only Supabase can
grant it.

The shared passcode had two problems. Anyone with the link was the same person,
and the only thing a run could belong to was a browser cookie. Accounts fix both
and are the base that payments will need.

- No supabase-js and no build step: the server speaks to Supabase Auth over
  plain HTTP and keeps the session in HttpOnly cookies.
- Payments sit behind a two-method interface, `Billing`, with no provider yet.
  Everyone is on the free plan. Choosing a provider is a separate decision.
- The card at the door is the same design, in Spanish. Only its contents changed.
- Upstream's passcode stays for a pod or a GPU of your own, and nothing changes
  locally.

Every setup step, and what has not been checked yet, is in
[`docs/somi/accounts.md`](docs/somi/accounts.md).

### Hybrid mode

Upstream already treats a backend as a URL plus a bearer token, and already
prints both from a pod so a studio on your own machine can drive a remote GPU.
Local and cloud are the same interface.

Two places block two backends being alive at once:

- `server/server.ts` caches one `Runner` for the process.
- `server/runner.ts` writes the base URL into `process.env`, because the Comfy
  SDK reads it from there.

The change is a backend registry, one `Runner` per backend id, and a per-instance
base URL. It is small and useful to everyone, so it goes upstream as a pull
request rather than living as a private patch.

### The design system is not ours to invent

SOMI XL follows the **Somi UI Design System**, audited from `somimarketing/somi-crm-pro`
at commit `8cecd27`: the same tokens the Somi CRM and the Client Portal run on.
Where that document and this one disagree, **that document wins**, because it is
read from a live codebase and this one is a plan.

It arrived after the first draft of this file and overruled two decisions below.
Both are corrected here rather than left to be discovered.

The tokens live in [`web/css/somi-xl.css`](web/css/somi-xl.css), which `index.html`
loads after `app.css` and which overrides upstream's token block. Upstream's own
values are left untouched in `app.css`, so a merge has nothing to fight.

### Typography

One family: **Segoe UI**. No second family, and no self-hosted font file.

```css
--font: "segoe-ui", "Segoe UI Variable Text", "Segoe UI", system-ui,
        -apple-system, sans-serif;
```

- **Inter is out.** The design system forbids it by name, and
  `web/fonts/inter.woff2` is deleted along with `archivo.woff2`. Both `@font-face`
  rules are gone from `app.css`.
- Windows resolves Segoe UI locally, so the studio still works with no network.
  That is the path this studio actually runs on.
- The Adobe Fonts kit `mwl5cya` is linked, as the design system requires, but
  loaded without blocking render: `media="print"` until `onload`. With the kit
  blocked the local family is used and the page is unchanged. This is the one
  deliberate deviation from "always link the kit", and the reason is that a studio
  on `127.0.0.1` must not wait on a CDN.
- **Headlines are Light (300), not Bold.** The earlier decision here said weight
  700 to 900. The design system sets page titles in Light and calls Semibold and
  Bold accents, so the type is quiet and the artwork is loud. Tracking stays
  `-0.02em`.
- Sentence case, not uppercase. Upstream's wide uppercase display face is gone
  with Archivo.

### Colour

**Black and white are the permanent foundation.** There is no mandatory accent
colour. Only two things are ever filled: the action you want, and the action you
cannot undo. Everything else is a chip.

Neutral foundation:

| Name | Value | Role |
| --- | --- | --- |
| Canvas | `#F7F6F2` | Light page |
| White | `#FFFFFF` | Light raised surface |
| Stone | `#EFEEE9` | Light quiet fill |
| Midnight | `#1C1C1C` | Dark page, light-mode text, primary on light |
| Graphite | `#252525` | Dark raised surface |
| Ink | `#111111` | Dark depth, overlays |

The signature palette is **artwork only**: a hero, a poster wall, a chart, an
attention dot. Never a surface, a control fill or body text.

| Name | Value |
| --- | --- |
| Sea Glass | `#8DDAC7` |
| Mist | `#D9EAE3` |
| Blush | `#F7B8D9` |
| Bougainvillea | `#F77DA8` |
| Ember | `#F9753A` |
| Chiltepín | `#C8371F` |
| Tinto | `#481314` |

**Retired, never use again:** `#1C1C1A` (old Midnight), Pacific Blue `#16336F`,
Coastal Mist `#B1BFE2`, Sandstone `#F0EEDF`, Sunset Signal `#FF492A`, `#303030`.
The first draft of this file listed five of those as the palette. They are gone.

Gradients, shaders and atmospheric backgrounds are welcome, as artwork: built from
`color-mix()` on the `--art-*` tokens over an Ink or Tinto base, with slow
ease-in-out loops, all stopped under reduced motion.

Upstream ships dark only, with an acid-yellow accent. SOMI XL ships both themes:
dark is the default, `[data-theme="light"]` is the light stage. Dark is relit, not
inverted, which is why no `--art-*` value changes between them.

No neon, no cyberpunk, no gaming interface, no RGB glow, no heavy glassmorphism,
no grain or noise textures, no generic AI dashboard.

### Free tools, with no account

Three public pages at `xl.somi.city/herramientas`, the only part of the platform
that needs no sign-in (accounts, or the passcode where there are none): **quitar-fondo** (`remove-bg`, BiRefNet, MIT),
**mejorar-foto** (`upscale` fixed at 2×, SeedVR2, Apache-2.0) and
**ampliar-imagen** (`upscale` at 2× or 4×). They live in
[`server/somi-tools.ts`](server/somi-tools.ts); `server.ts` only hands them the
request before the account and passcode checks.

- **Open licences only.** A tool runs an app only if every model it can load,
  lite copies included, is Apache-2.0 or MIT. It is checked at start-up, so a
  manifest that changes licence switches its tool off rather than shipping it.
- **Mejorar and ampliar are the same app.** No other OPEN image app restores a
  photo, and a new workflow would have to run on a GPU before it could be
  offered. Mejorar is the 2× restoration with no choices; a same-size version is
  a candidate for phase 9.
- **Three a day per address, sixty a day in all**, both per UTC day and both set
  from the environment. Addresses are never stored: the count keeps an HMAC under
  a key replaced daily, IPv6 counted by its /64. Free runs also respect the
  studio's `FREEFIELD_MAX_ACTIVE`, so they never take a client's slot.
- **The bot check is our own proof of work**, not a captcha vendor: no third-party
  script, no extra cookie banner, nothing to sign up for. It makes each attempt
  cost about a second; the counts are the real limit.
- **Then the invite.** After the third image the page offers "Crea tu cuenta",
  which goes to `FREEFIELD_SIGNUP_URL`, by default `/`: the account door, where
  Google or an email link creates the account (docs/somi/accounts.md, "Who can
  sign up"). If sign-up is closed there, point this somewhere that explains how
  to get one.

### Where our code goes

Upstream merges must stay cheap. So:

- **Tokens over edits.** Change the custom properties in
  [`web/css/somi-xl.css`](web/css/somi-xl.css), which overrides upstream's token
  block from a file upstream does not have. Never component internals, and never
  `app.css`'s own values.
- **New files over modified files.** Somi additions live in files upstream does
  not have. Prefer a new module to a changed one.
- **Our apps are folders.** A Somi tool is `apps/<id>/app.json` plus
  `apps/<id>/workflow.api.json`, exactly as upstream's are. No per-app code, ever.
- **Fixes go upstream.** Anything that is a genuine improvement, not a Somi
  preference, becomes a pull request to `neuregex/freefield`.

### Navigation

The top bar is **Inicio, Modelos, Generar, Sitios and Biblioteca**, plus "Herramientas Somi" marked Pronto, in Spanish, replacing
upstream's Explore, Image, Video, Audio, Apps, Library and featured apps. It is a
presentation layer in [`web/js/somi-xl-sections.js`](web/js/somi-xl-sections.js),
with no manifest change:

- **Inicio** (`#/`) asks "¿Qué quieres crear?": one composer that runs Create Image
  or H3 Video, then rows for the chosen workspace. The workspace is in the URL
  (`?espacio=arquitectura`), so each industry has its own link. Workspaces map to
  app ids in [`web/js/somi-xl-espacios.js`](web/js/somi-xl-espacios.js), not in any
  manifest. Credits and the avatar wait for accounts, and site templates wait for
  `sitios/`: until then they are not shown at all. Screenshots in
  [`docs/somi/inicio/`](docs/somi/inicio/).
- **Generar** groups apps by the result a client asks for (Foto de producto, Quitar
  fondo, Video corto), never by model name.
- **Modelos** lists each open model with the apps built on it.
- **Sitios** is a reserved placeholder with nothing behind it yet.
- **Biblioteca** is upstream's Library.

Every app stays reachable: `#/app/<id>`, the full store at `#/apps` (linked from
Generar and Modelos), and upstream's Explore at `#/explore`. The section copy is
Spanish whatever the language picker says; the rest of the studio still follows it.

### The front door

**xl.somi.city leads with what Somi sells, not with the sign-in.** Decided by the
owner on 29 Nov. A signed-out visitor at `/` sees the template gallery: a
showcase where the featured templates take turns, each name in its own display
face from the XL kit, then every template with a cover, Hecho a la medida,
Crea con IA and Cotizar. The page is
[`server/somi-puerta-galeria.ts`](server/somi-puerta-galeria.ts), served from
[`server/somi-puerta.ts`](server/somi-puerta.ts). It replaced the first
version, five cards on a turning ring.

- **Plantillas** opens the public template showcase at `/plantillas`.
- **Generar** opens the same sign-in card as before, now at `/entrar`. After
  sign-in it lands on Create Image or H3 Video. Only those two destinations
  exist, so nothing a visitor types can become a redirect.
- **Cotizar** is a public form. Each request is one line in
  `cotizaciones.jsonl` on the web volume, with no IP address. Admins read them
  in the studio at `#/cotizaciones`.
- **Contenido** goes to somi.city.

Public routes all follow the pattern PR #4 set: one handler per module, called
right after the cross-site check and before accounts. Signed in, `/` is still
the studio. A pod behind its passcode is unchanged.

The showcase drum on `/plantillas` is after CrafterUI's "Works Wheel" (MIT,
notice kept where geometry was ported). The scroll strips the gallery plays are
`plantillas/portadas/<slug>-recorrido.webp`, made by
`node tools/plantillas_recorridos.mjs` against a local studio.

### Rules that do not bend

- Never damage the existing ComfyUI installation on the workstation. SOMI XL
  clones its own ComfyUI at upstream's pinned commit, in its own directory.
- Never download a model without approval.
- Never rent a GPU, start a paid service or run a paid job without approval.
- Never bind the studio to anything but `127.0.0.1` on the workstation.
- Never commit a token, a passcode or a key.
- Never replace a working feature with mock data.
- Never remove an upstream app. Every one of the 120 stays reachable, whatever
  this hardware can run.
- Never claim a tool works before it has run on a GPU and produced a file.

## Phases

| Phase | Work | State |
| --- | --- | --- |
| 0 | Fork, upstream remote, read the workstation | **Done.** [`workstation.md`](docs/somi/workstation.md) |
| 1 | This decision record and the reference documents | **Done** |
| 2 | Local mode: own ComfyUI at the pinned commit, model reuse by hardlink | **Done.** Own ComfyUI at `e3bee7f`, both nodes pinned, 46 GB hardlinked, studio on `127.0.0.1:3000`. No pack downloaded yet. |
| 3 | Measure the real RTX 3060, pack by pack, and regenerate `hardware.md` from those runs | **Started.** First app measured: [`measured-3060.md`](docs/somi/measured-3060.md). The rest need downloads. |
| 4 | Backend registry, Local and Cloud selector, cost estimator, per-backend history | Blocked on phase 3 |
| 5 | Cloud mode on Modal, one measured run, confirm scale to zero. Clients at xl.somi.city through a Vercel rewrite | **Live** at xl.somi.city: Modal for the GPU, a Vercel rewrite for the name ([`hosting.md`](docs/somi/hosting.md)). First real runs done 28 Nov (an H3 video, six Create Image stills). The studio page reads the models volume read-only and shows only the apps it can run; Lite is the default where only lite copies are in. |
| 6 | The SOMI XL design system and the full visual rebrand | **Tokens, type, both themes and the naming done** ([`web/css/somi-xl.css`](web/css/somi-xl.css)). Artwork landed 28 Nov and is wired in. **Light stage done 28 Nov and the default**, dark by the top-bar toggle, passcode page always light ([`somi-xl-light.css`](web/css/somi-xl-light.css), generated by `tools/somi_light_css.mjs`). |
| 7 | The workspace grouping (filmmaking, photography, advertising, architecture, interior design, motion graphics) and the Spanish catalogue | **Started 29 Nov.** The bar is Inicio, Modelos, Generar, Sitios, Biblioteca (#2). Inicio is "¿Qué quieres crear?" with the six workspaces as a filter, `?espacio=<id>` per industry (#10, design "Inicio C"); workspace to app mapping in `web/js/somi-xl-espacios.js`, no manifest change. Next: workspace example images made in XL instead of upstream's samples. |
| 8 | Claude-driven generation, documented. First imported custom app. | Blocked on phase 4 |
| 9 | Somi's own creative tools, one at a time, each validated on a GPU | Blocked on phase 8 |
| 10 | Client portal integration | Needs approval |

Phase 3 is the gate. Until those runs exist, the compatibility table is an
estimate, and estimates were wrong by 4 to 8 GB.

## Merge log

PRs into `claude/phase-1-foundation`, each merged only on the owner's yes. A merge is
not a deploy: the live site changes only when `infra/web_app.py` is deployed.

| Date | PR | What | Deployed |
| --- | --- | --- | --- |
| 28 Nov 2026 | [#5](https://github.com/somimarketing/somi-cinema/pull/5) | Client accounts on Supabase Auth in place of the passcode ([`accounts.md`](docs/somi/accounts.md)) | 29 Nov 2026 |
| 29 Nov 2026 | [#2](https://github.com/somimarketing/somi-cinema/pull/2) | The bar is Modelos, Generar, Sitios and Biblioteca | 29 Nov 2026 |
| 29 Nov 2026 | [#10](https://github.com/somimarketing/somi-cinema/pull/10) | Inicio: "¿Qué quieres crear?" filtered by workspace (Inicio C) | 29 Nov 2026 |
| 29 Nov 2026 | [#11](https://github.com/somimarketing/somi-cinema/pull/11) | Rounder controls (radius tokens 6/10/14/20, every button and pill a full pill), a Navigation 3 style bar rebuilt in our CSS (no React Bits Pro source in this public repo), the full lockup in the bar, a blur-in heading | 29 Nov 2026 |
| 29 Nov 2026 | [#12](https://github.com/somimarketing/somi-cinema/pull/12) | Split sign-in page with the owner's picture (XL on a green monitor); an email link shows an "Entrar" button and verifies only on the tap, so link previews cannot spend it; refusals logged; a signed-out tab reloads to the door | 29 Nov 2026 |
| 29 Nov 2026 | [#13](https://github.com/somimarketing/somi-cinema/pull/13) | Sign-in opens like portal.somi.city's welcome (picture 8, "Bienvenido a Somi XL.", Explorar pill) and the pill morphs into the original Google and email card; the door loads the Adobe Fonts kit | 29 Nov 2026 |
| 29 Nov 2026 | [#14](https://github.com/somimarketing/somi-cinema/pull/14) | Desktop sign-in is the portal's welcome line, "Hola, [picture] bienvenido a [Somi XL]", with a moving Sea Glass pill (the portal's flow shader in plain WebGL) that morphs into the sign-in card; phones keep the welcome card | 29 Nov 2026 |
| 29 Nov 2026 | [#18](https://github.com/somimarketing/somi-cinema/pull/18) | Hosted site drops the My GPU chip and the VRAM map link; the XL mark can no longer be covered on phones | 29 Nov 2026 |
| 29 Nov 2026 | [#4](https://github.com/somimarketing/somi-cinema/pull/4) | Free tools at /herramientas: three open-licence apps, no login | 29 Nov 2026 |
| 29 Nov 2026 | [#17](https://github.com/somimarketing/somi-cinema/pull/17) | Templates arquitectura-studio and despacho-legal, effects rewritten as Somi's own code | 29 Nov 2026 |
| 29 Nov 2026 | [#19](https://github.com/somimarketing/somi-cinema/pull/19) | Templates odonta, savia and torre, made-to-order verda, scroll captures and their script | 29 Nov 2026 |
| 29 Nov 2026 | [#16](https://github.com/somimarketing/somi-cinema/pull/16) | Public template showcase at /plantillas with live previews and "Hecho a la medida" | 29 Nov 2026 |
| 29 Nov 2026 | [#15](https://github.com/somimarketing/somi-cinema/pull/15) | Public home: the gallery (rotating featured template, each name in its own kit font), Cotizar, the XL intro once per visit, sign-in that lands on Generar | 29 Nov 2026 |
| 29 Nov 2026 | [#20](https://github.com/somimarketing/somi-cinema/pull/20) | Home hero in the Awwwards proportions (browser frame, only the date boxed), names in Tangier, Nimbus Sans Extended, Franklin Gothic Compressed, Neue Haas or Helvetica at about 7vw, opening on Torre then Paleta; "Lo quiero" reads "Comprar"; the badge mark centred; the XL intro on every home load | 29 Nov 2026 |
| 29 Nov 2026 | [#21](https://github.com/somimarketing/somi-cinema/pull/21) | Phone home bar: the search stays in the bar between the mark and the menu, reading "Buscar" | 29 Nov 2026 |
| 29 Nov 2026 | [#22](https://github.com/somimarketing/somi-cinema/pull/22) | Home showcase: a next arrow in place of the pause and play button | 29 Nov 2026 |
| 29 Nov 2026 | [#23](https://github.com/somimarketing/somi-cinema/pull/23) | Home search in Awwwards' colours: a flat fill a step darker than the page, icon and placeholder in the text colour | 29 Nov 2026 |
| 29 Nov 2026 | [#24](https://github.com/somimarketing/somi-cinema/pull/24) | Home buttons in Awwwards' colours: the light ones (menu, next arrow, Ver en vivo, back to top) are the page colour with a thin dark outline, the dark ones stay solid; the search drops iOS's own white field | 29 Nov 2026 |
| 29 Nov 2026 | [#25](https://github.com/somimarketing/somi-cinema/pull/25) | Template copy pass: all eight templates and the showcase reviewed for wrong words, literal translations, dead-end buttons and claims the page does not back | 29 Nov 2026 |
| 29 Nov 2026 | [#26](https://github.com/somimarketing/somi-cinema/pull/26) | Four new templates: Orilla (bienes raíces), Salitre (restaurante), Agente IA (sample brand Velador) and Nácar (clínica estética), with sample data in place of every visible [DATO]; home hero rotation unchanged | 29 Nov 2026 |
| 29 Nov 2026 | [#27](https://github.com/somimarketing/somi-cinema/pull/27) | Home section headlines at about half their size (Hecho a la medida and Crea con IA up to 52px, PLANTILLAS 88px, ¿Tienes un proyecto? 64px) | 29 Nov 2026 |
| 29 Nov 2026 | [#28](https://github.com/somimarketing/somi-cinema/pull/28) | Orilla's hero is the owner's photo of the cliffs and the beach at sunset; preview and covers retaken | 29 Nov 2026 |
| 29 Nov 2026 | [#29](https://github.com/somimarketing/somi-cinema/pull/29) | Orilla: the owner's 5 s video in the split hero (synced halves, photo as poster), type in Helvetica Neue with P22 Cezanne accents (kit mwl5cya only) | 29 Nov 2026 |
| 29 Nov 2026 | [#31](https://github.com/somimarketing/somi-cinema/pull/31) | Orilla becomes a Somi XL showcase: the whole page in the hero's light (sunlit cream, sand, golden sandstone, blue-grey sky, haze with light rays, teal-green water), one warm grade on every photo, "Orilla" and its wordmark replaced by the XL icon, the XL main mark and "Somi Extended Library"; card "Somi XL · bienes raíces" | 29 Nov 2026 |
| 29 Nov 2026 | [#30](https://github.com/somimarketing/somi-cinema/pull/30) | New template Ladera (casas modulares, sample brand Ladera Casas Modulares, Vite) in the home grid and /plantillas; photo source unknown, flagged in IMAGENES.md | 29 Nov 2026 |
| 29 Nov 2026 | [#32](https://github.com/somimarketing/somi-cinema/pull/32) | Grupo Vejar as a "Hecho a la medida" client project (photo and video licences unknown, client consent to confirm); four new hero slides (Bienes raíces, Ladera, Grupo Vejar, Verda), medida sites now allowed in the hero | 29 Nov 2026 |
| 29 Nov 2026 | [#33](https://github.com/somimarketing/somi-cinema/pull/33) | Hero titles only in the showcase's faces (Ladera in Franklin Gothic, Bienes raíces in Tangier, Verda in Nimbus Sans Extended); Grupo Vejar is a "Proyecto exclusivo" with a greyed "No está a la venta" | 29 Nov 2026 |
| 29 Nov 2026 | [#34](https://github.com/somimarketing/somi-cinema/pull/34) | New template Ruta Sonora (road trip por Sonora, Next.js); the hero now opens Ladera, Verda, Grupo Vejar, Bienes raíces, Ruta Sonora, then the other seven | 29 Nov 2026 |
| 1 Dec 2026 | [#35](https://github.com/somimarketing/somi-cinema/pull/35) | The home hero plays each site's first 10 s as a 1920x1080 MP4 (tools/plantillas_videos.mjs) instead of the stretched scroll strip; only the slide on show loads, the next one a little ahead; reduced motion and data saver show the poster; MP4s served in byte ranges | 1 Dec 2026 |
| 1 Dec 2026 | [#36](https://github.com/somimarketing/somi-cinema/pull/36) | Nácar: titles in Neue Haas Grotesk Display (kit mwl5cya), hero headline bold; new hero photo from the owner (licence to confirm); text over the opened hero in ink | 1 Dec 2026 |
| 1 Dec 2026 | [#37](https://github.com/somimarketing/somi-cinema/pull/37) | Altiva: owner's building photo (licence to confirm) with an orange ribbon drawn on scroll into the open floor, behind the railing and the roof peak; bold headline; Ladera-style header and full-screen menu; accents from yellow to orange | 1 Dec 2026 |
| 1 Dec 2026 | [#38](https://github.com/somimarketing/somi-cinema/pull/38) | Orilla: the picture after the cover ("La línea del agua") is the owner's pool photo (looks like a film still; licence to confirm) | 1 Dec 2026 |
| 1 Dec 2026 | [#39](https://github.com/somimarketing/somi-cinema/pull/39) | Fix for #35: Vercel's edge cached one byte range per video URL and served it to everyone (Ladera's video broke); MP4s now send CDN-Cache-Control and Vercel-CDN-Cache-Control no-store, the home links videos and posters with ?v=<size>; Altiva's video recorded again with its new hero | 1 Dec 2026 |
| 3 Dec 2026 | [#40](https://github.com/somimarketing/somi-cinema/pull/40) | Altiva Corporativa opens the home showcase and leads the Plantillas grid and /plantillas; Despacho legal is off the site (out of the catalogue and the image, source kept in `plantillas/despacho-legal/`) | Pending |
| 4 Dec 2026 | [#41](https://github.com/somimarketing/somi-cinema/pull/41) | Pre-launch check of the front door and all 14 templates: privacy notices (Cotizar, /entrar, every template that collects data), COFEPRIS blocks on Odonta, Nácar and Savia, sample data instead of visible [DATO], working buttons, AA contrast, public favicon, indexing for /, /plantillas and /cotizar with noindex on previews, share image, lighter first loads (Grupo Vejar, Ladera, Orilla), risky images retired (Orilla pool photo, Paleta third-party art, Ruta Sonora texture), every cover regenerated. Reports in the PR | Pending |
