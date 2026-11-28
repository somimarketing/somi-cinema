# SOMI CINEMA

SOMI CINEMA is Somi's creative studio for image, video, audio and VFX production,
built on [Freefield](https://github.com/neuregex/freefield) by Sammir Femat
(neuregex), which rebuilds Higgsfield's creative apps on ComfyUI and open-weights
models.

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

**Modal is Cloud Mode.** It bills per second of work, scales to zero 10 minutes
after the last request (`scaledown_window=600` in `infra/modal_app.py`), and
keeps models in a persistent volume. Auto-shutdown is therefore already built and
costs nothing to add.

RunPod and Vast.ai stay supported and documented for long batch sessions, where
an hourly rate on a busy pod beats per-second billing. They have no
auto-shutdown. We build an idle watchdog for them only if they get used.

Measured cloud cost is small: one run of all 40 cloud apps is 65.7 minutes of GPU
time, about 2.14 US dollars at the L40S rate upstream quotes. A single LTX-2.5
video clip is about 5 cents. Idle pod time, not GPU seconds, is the cost risk.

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

### Typography

Segoe UI is the Somi default, shared with the Somi CRM and the client portal.

```css
--font-sans: "Segoe UI Variable Text", "Segoe UI", "Inter Variable", "Inter",
             system-ui, sans-serif;
--font-display: "Segoe UI Variable Display", "Segoe UI", "Inter Variable",
                "Inter", system-ui, sans-serif;
```

- Windows resolves Segoe UI locally, so the studio works with no network. That is
  the path this studio actually runs on.
- Inter stays as the offline fallback. It is already self-hosted in
  `web/fonts/inter.woff2`.
- The Adobe Fonts kit `mwl5cya` is a progressive enhancement only, never a
  dependency. The studio must render correctly with the kit blocked.
- No proprietary font file is committed or served from this repository.
- Headlines use weight 700 to 900 with tracking from `-0.02em` to `-0.04em`, set
  once as tokens.
- `web/fonts/archivo.woff2` and the `--display` token that loads it are removed in
  the design phase.

### Colour

Black and white are the constant. The accent colours are used selectively, never
all at once.

| Name | Value |
| --- | --- |
| Midnight | `#1C1C1A` |
| Pacific Blue | `#16336F` |
| Coastal Mist | `#B1BFE2` |
| Sandstone | `#F0EEDF` |
| Sunset Signal | `#FF492A` |

Upstream ships dark only, with an acid-yellow accent. SOMI CINEMA ships both
themes. Every value is a token in `web/app.css`. No colour is written at a call
site.

No neon, no cyberpunk, no gaming interface, no RGB glow, no heavy
glassmorphism, no generic AI dashboard.

### Where our code goes

Upstream merges must stay cheap. So:

- **Tokens over edits.** Change the custom properties at the top of
  `web/app.css`, not component internals.
- **New files over modified files.** Somi additions live in files upstream does
  not have. Prefer a new module to a changed one.
- **Our apps are folders.** A Somi tool is `apps/<id>/app.json` plus
  `apps/<id>/workflow.api.json`, exactly as upstream's are. No per-app code, ever.
- **Fixes go upstream.** Anything that is a genuine improvement, not a Somi
  preference, becomes a pull request to `neuregex/freefield`.

### Rules that do not bend

- Never damage the existing ComfyUI installation on the workstation. SOMI CINEMA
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
| 2 | Local mode: own ComfyUI at the pinned commit, model reuse by hardlink, `image-flux3` and `upscale` | Needs approval for Python dependencies and `npm ci`. Model downloads separate. |
| 3 | Measure the real RTX 3060. Run the 64 in-VRAM apps, then the 16 RAM-offload ones, then a sample of the 38 pagefile ones. Retest `motion-transfer` and `upscale-video`. Regenerate `docs/somi/hardware.md` from those runs. | Blocked on phase 2. Pagefile already sized. Three `video-h3` apps can be measured with no download. |
| 4 | Backend registry, Local and Cloud selector, cost estimator, per-backend history | Blocked on phase 3 |
| 5 | Cloud mode on Modal, one measured run, confirm scale to zero | Needs a Modal account and approval |
| 6 | The SOMI CINEMA design system and the full visual rebrand | Needs brand assets |
| 7 | The studio grouping and the Spanish catalogue | Blocked on phase 6 |
| 8 | Claude-driven generation, documented. First imported custom app. | Blocked on phase 4 |
| 9 | Somi's own creative tools, one at a time, each validated on a GPU | Blocked on phase 8 |
| 10 | Client portal integration | Needs approval |

Phase 3 is the gate. Until those runs exist, the compatibility table is an
estimate, and estimates were wrong by 4 to 8 GB.
