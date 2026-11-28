# How each app behaves on the workstation

> **Ten apps have now been measured on the real card.** Where this file and
> [`measured-3060.md`](measured-3060.md) disagree, that one wins: it is this
> machine, and this file is the lab's L40S capped to 12 GB. The headline so far is
> that `upscale-video`, listed below as failing at 12 GB in both versions,
> finished on a short clip. The lab's RAM and VRAM figures otherwise held to
> within about 1.5 per cent.


Written by `tools/somi_hardware.py`. Workstation: RTX 3060 12 GB, Ryzen 5 5600X, 32 GB RAM, Windows.
Physical RAM available to a run: about 26 GB of 32 GB, leaving 6 GB to Windows.

Source: `docs/vram-measured.json`. The lab ran each base pipeline with ComfyUI's
memory capped to 12 GB, so `ok` in that file says the run **finished** on a card
this size. Estimates in `docs/vram-map.json` are not used: against the measured
apps their RAM figures are 4 to 8 GB high.

## Running out of RAM is not the same as failing

Upstream's own note in `docs/vram-map.md`: when the largest step does not fit,
"ComfyUI keeps part of the weights in RAM and moves them in each step; **it runs,
slower**". When the RAM peak is above physical RAM, Windows pages the rest to the
SSD. It still runs, much slower, as long as the pagefile is big enough.

So the question is never whether an app can run here. It is how long it takes.

| Tier | Apps | What happens |
| --- | ---: | --- |
| in VRAM | 64 | The largest step fits in the card. No offload. Fast. |
| RAM offload | 16 | Weights move between RAM and the card each step. Slower. |
| pagefile | 38 | RAM peak above 26 GB. Windows pages to the SSD. Much slower. |
| fails | 2 | Did not finish at 12 GB in any version. |

**118 of 120 apps run on this machine. 2 do not.**

Cloud is therefore a choice about time and electricity, not about capability.

## By pack

A pack is one pipeline, so the heaviest measured app in it decides for the rest.
`Pagefile` is how much paging space the run needs beyond physical RAM. An app whose
own weights fit inside the card is `in VRAM` whatever its pack does here, which is
why `upscale` reads **fails** while 5 of its 6 apps run in VRAM: only `upscale-video`
fails.

| Pack | Apps | Measured app | Version | Peak VRAM | Peak RAM | Seconds | Pagefile | Tier |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| `audio` | 2 | `sfx` | full | 9.67 GB | 25.8 GB | 17 s | none | RAM offload |
| `image` | 1 | `z-image` | lite | 9.66 GB | 9.3 GB | 11 s | none | RAM offload |
| `image-flux3` | 58 | `create-image` | lite | 9.94 GB | 19.4 GB | 37 s | none | RAM offload |
| `image-krea2` | 2 | `styles` | lite | 11.10 GB | 19.8 GB | 29 s | none | RAM offload |
| `image-moss` | 1 | `moss-image` | full | 8.21 GB | 15.7 GB | 26 s | none | RAM offload |
| `image-qwen-edit` | 5 | `relight` | lite | 10.79 GB | 25.3 GB | 30 s | none | RAM offload |
| `video-wan-effects` | 4 | `effects` | lite | 12.09 GB | 24.3 GB | 348 s | none | RAM offload |
| `video-h3` | 4 | `h3-video` | lite | 10.69 GB | 49.2 GB | 89 s | +23 GB | pagefile |
| `video-ltx25` | 32 | `video` | lite | 11.86 GB | 40.2 GB | 64 s | +14 GB | pagefile |
| `video-scail` | 1 | `recast` | lite | 10.61 GB | 32.7 GB | 158 s | +7 GB | pagefile |
| `video-wan-camera` | 1 | `camera-moves` | lite | 13.38 GB | 37.4 GB | 327 s | +11 GB | pagefile |
| `core` | 2 | — | — | — | — | — | — | no models |
| `upscale` | 6 | `upscale-video` | both | — | — | — | — | **fails** |
| `video-wan` | 1 | `motion-transfer` | both | — | — | — | — | **fails** |

## Send these to a cloud GPU by default

Not because they cannot run here, but because they page to disk or take over
150 seconds even on a GPU with the memory to hold them.

**video** (42): `asmr-host`, `asmr-product`, `asmr-whisper`, `behind-the-scenes`, `bullet-time-scene`, `bullet-time-splash`, `bullet-time-white`, `camera-copy`, `camera-moves`, `chameleon`, `cinema-video`, `cloud-surf`, `dub`, `effects`, `extend-video`, `genjutsu`, `h3-photo`, `h3-video`, `idol`, `kick-ad`, `magic-button`, `melting-doodle`, `mixed-media`, `morph`, `mukbang`, `rap-video`, `recast`, `reframe`, `reshoot`, `roller-coaster`, `sdr-hdr`, `speak`, `storm-creature`, `talking`, `transitions`, `truck-ad`, `vfx-clean-plate`, `vfx-day-to-night`, `vfx-water`, `video`, `video-t2v`, `volcano-ad`

## Fails at 12 GB

- `motion-transfer`
- `upscale-video`

`upscale-video` fails with only 22 to 24 GB of RAM in use, so RAM is not its
problem: its frame activations do not fit the card. Fewer frames per batch
should carry it. `motion-transfer` fails at 12 and 16 GB and finishes at 24 GB
lite. Both get `--lowvram` and `--reserve-vram` tried before anyone calls them
incompatible.

## Runs here, by tier

**in VRAM, image** (60): `ai-influencer`, `ai-influencer-photo`, `billboard`, `breakdown`, `brick-toy`, `burning-sunset`, `cafe-60s`, `character`, `character-3`, `character-swap`, `cinema-studio`, `color-grade`, `comic-book`, `commercial-faces`, `depth-map`, `edit`, `edit-text`, `expand-image`, `face-swap`, `fashion-factory`, `figure-3d`, `fridge-ad`, `game-styles`, `giallo`, `giant-product`, `glitter-sticker`, `graffiti-ad`, `headshot`, `image-effects`, `inpaint`, `j-magazine`, `j-poster`, `japanese-show`, `macro-product`, `macro-scene`, `mascot`, `meme`, `micro-beasts`, `moodboard`, `mural`, `outfit-shot`, `outfit-swap`, `outfit-vending`, `packshot`, `paint-app`, `photodump`, `pixel-game`, `plushie`, `poster`, `product-shot`, `remove-bg`, `renaissance`, `render-3d`, `sketch-to-real`, `skin-enhancer`, `style-snap`, `try-on`, `ugc-shot`, `upscale`, `victory-card`

**in VRAM, video** (1): `video-remove-bg`

**in VRAM, utility** (3): `smoke`, `smoke-invert`, `smooth`

**RAM offload, image** (10): `angles`, `create-image`, `moss-image`, `relight`, `shots`, `style-reference`, `styles`, `whats-next`, `z-image`, `zooms`

**RAM offload, video** (4): `bullet-time-scene`, `bullet-time-splash`, `bullet-time-white`, `effects`

**RAM offload, audio** (2): `music`, `sfx`

**pagefile, video** (38): `asmr-host`, `asmr-product`, `asmr-whisper`, `behind-the-scenes`, `camera-copy`, `camera-moves`, `chameleon`, `cinema-video`, `cloud-surf`, `dub`, `extend-video`, `genjutsu`, `h3-photo`, `h3-video`, `idol`, `kick-ad`, `magic-button`, `melting-doodle`, `mixed-media`, `morph`, `mukbang`, `rap-video`, `recast`, `reframe`, `reshoot`, `roller-coaster`, `sdr-hdr`, `speak`, `storm-creature`, `talking`, `transitions`, `truck-ad`, `vfx-clean-plate`, `vfx-day-to-night`, `vfx-water`, `video`, `video-t2v`, `volcano-ad`

## Carried by a lighter app, not measured

These sit in a pack a measured app carried, but their own largest step is
bigger than that app's, so nothing has shown them running on this card.

| App | Carried by | Its largest step | That app's |
| --- | --- | ---: | ---: |
| `bullet-time-splash` | `effects` | 22.23 GB | 16.76 GB |
| `bullet-time-white` | `effects` | 22.23 GB | 16.76 GB |
| `camera-copy` | `video` | 22.15 GB | 21.50 GB |
| `chameleon` | `video` | 21.89 GB | 21.50 GB |
| `cinema-video` | `video` | 27.33 GB | 21.50 GB |
| `cloud-surf` | `video` | 21.89 GB | 21.50 GB |
| `dub` | `video` | 23.97 GB | 21.50 GB |
| `genjutsu` | `video` | 22.81 GB | 21.50 GB |
| `mixed-media` | `video` | 22.15 GB | 21.50 GB |
| `morph` | `video` | 21.89 GB | 21.50 GB |
| `reframe` | `video` | 22.81 GB | 21.50 GB |
| `roller-coaster` | `video` | 21.89 GB | 21.50 GB |
| `sdr-hdr` | `video` | 22.81 GB | 21.50 GB |
| `transitions` | `video` | 21.89 GB | 21.50 GB |
| `vfx-clean-plate` | `video` | 21.83 GB | 21.50 GB |
| `vfx-day-to-night` | `video` | 21.83 GB | 21.50 GB |
| `vfx-water` | `video` | 22.41 GB | 21.50 GB |
| `volcano-ad` | `video` | 21.89 GB | 21.50 GB |
| `whats-next` | `relight` | 21.58 GB | 21.52 GB |

## What is still unproven

- The lab capped an L40S's memory to imitate a 12 GB card. It did not run on an
  RTX 3060. Ampere kernels differ, and `nvfp4` and `mxfp8` files are dequantized
  on Ampere rather than run natively, so they save memory and cost speed.
- The lab ran on Linux with the RAM physically present. The `pagefile` tier
  assumes Windows pages the difference to the SSD at a speed cost. That has to
  be confirmed on the machine, with the pagefile sized for the largest app in
  use (the worst measured case needs about 49 GB of RAM plus pagefile together).
- Seconds above are L40S seconds at a memory cap, not 3060 seconds.
