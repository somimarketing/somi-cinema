# Local or cloud, app by app

Written by `tools/somi_hardware.py`. Workstation: RTX 3060 12 GB, Ryzen 5 5600X, 32 GB RAM, Windows.
Usable RAM: 26 GB of 32 GB, leaving 6 GB to Windows.

Source: `docs/vram-measured.json`, the lab's runs with ComfyUI's memory capped
to 12 GB. Estimates in `docs/vram-map.json` are not used for the verdict: against
the measured apps their RAM figures are 4 to 8 GB high.

**Local: 80 apps. Cloud: 40 apps.**

## By pack

A pack is one pipeline, so the heaviest measured app in it decides for the rest.

| Pack | Apps | Measured app | Variant | Peak VRAM | Peak RAM | Seconds | Verdict |
| --- | ---: | --- | --- | ---: | ---: | ---: | --- |
| `image` | 1 | `z-image` | lite | 9.66 GB | 9.3 GB | 11 s | **local** |
| `image-flux3` | 58 | `create-image` | lite | 9.94 GB | 19.4 GB | 37 s | **local** |
| `image-krea2` | 2 | `styles` | lite | 11.10 GB | 19.8 GB | 29 s | **local** |
| `image-moss` | 1 | `moss-image` | full | 8.21 GB | 15.7 GB | 26 s | **local** |
| `audio` | 2 | `sfx` | full | 9.67 GB | 25.8 GB | 17 s | local, tight |
| `core` | 2 | — | — | — | — | — | no models |
| `image-qwen-edit` | 5 | `relight` | lite | 10.79 GB | 25.3 GB | 30 s | local, tight |
| `upscale` | 6 | `upscale-video` | both | — | — | — | **cloud**: out of memory in every version |
| `video-h3` | 4 | `h3-video` | lite | 10.69 GB | 49.2 GB | 89 s | **cloud**: needs 49 GB of RAM |
| `video-ltx25` | 32 | `video` | lite | 11.86 GB | 40.2 GB | 64 s | **cloud**: needs 40 GB of RAM |
| `video-scail` | 1 | `recast` | lite | 10.61 GB | 32.7 GB | 158 s | **cloud**: needs 33 GB of RAM |
| `video-wan` | 1 | `motion-transfer` | both | — | — | — | **cloud**: out of memory in every version |
| `video-wan-camera` | 1 | `camera-moves` | lite | 13.38 GB | 37.4 GB | 327 s | **cloud**: needs 37 GB of RAM |
| `video-wan-effects` | 4 | `effects` | lite | 12.09 GB | 24.3 GB | 348 s | local, tight |

## Runs locally

**image** (70): `ai-influencer`, `ai-influencer-photo`, `angles`, `billboard`, `breakdown`, `brick-toy`, `burning-sunset`, `cafe-60s`, `character`, `character-3`, `character-swap`, `cinema-studio`, `color-grade`, `comic-book`, `commercial-faces`, `create-image`, `depth-map`, `edit`, `edit-text`, `expand-image`, `face-swap`, `fashion-factory`, `figure-3d`, `fridge-ad`, `game-styles`, `giallo`, `giant-product`, `glitter-sticker`, `graffiti-ad`, `headshot`, `image-effects`, `inpaint`, `j-magazine`, `j-poster`, `japanese-show`, `macro-product`, `macro-scene`, `mascot`, `meme`, `micro-beasts`, `moodboard`, `moss-image`, `mural`, `outfit-shot`, `outfit-swap`, `outfit-vending`, `packshot`, `paint-app`, `photodump`, `pixel-game`, `plushie`, `poster`, `product-shot`, `relight`, `remove-bg`, `renaissance`, `render-3d`, `shots`, `sketch-to-real`, `skin-enhancer`, `style-reference`, `style-snap`, `styles`, `try-on`, `ugc-shot`, `upscale`, `victory-card`, `whats-next`, `z-image`, `zooms`

**video** (5): `bullet-time-scene`, `bullet-time-splash`, `bullet-time-white`, `effects`, `video-remove-bg`

**audio** (2): `music`, `sfx`

**utility** (3): `smoke`, `smoke-invert`, `smooth`


## Needs a cloud GPU

**video** (40): `asmr-host`, `asmr-product`, `asmr-whisper`, `behind-the-scenes`, `camera-copy`, `camera-moves`, `chameleon`, `cinema-video`, `cloud-surf`, `dub`, `extend-video`, `genjutsu`, `h3-photo`, `h3-video`, `idol`, `kick-ad`, `magic-button`, `melting-doodle`, `mixed-media`, `morph`, `motion-transfer`, `mukbang`, `rap-video`, `recast`, `reframe`, `reshoot`, `roller-coaster`, `sdr-hdr`, `speak`, `storm-creature`, `talking`, `transitions`, `truck-ad`, `upscale-video`, `vfx-clean-plate`, `vfx-day-to-night`, `vfx-water`, `video`, `video-t2v`, `volcano-ad`


## Local by inference, not yet measured

These sit in a pack a measured app carried, but their own largest phase is
bigger than that app's, so nothing has shown them running on this card.
Phase 3 measures each one.

| App | Carried by | Its largest phase | That app's |
| --- | --- | ---: | ---: |
| `bullet-time-splash` | `effects` | 22.23 GB | 16.76 GB |
| `bullet-time-white` | `effects` | 22.23 GB | 16.76 GB |
| `whats-next` | `relight` | 21.58 GB | 21.52 GB |

## Retest before calling anything incompatible

- `upscale-video` fails on 3.96 GB of weights. The weights fit; the frame
  activations do not. Fewer frames per batch should carry it.
- `motion-transfer` fails at 12 and 16 GB, finishes at 24 GB lite. Try
  `--lowvram` and `--reserve-vram`.
- `recast` and `camera-moves` sit just over the line. Closing other
  applications may be enough.
- Every figure was measured on an L40S with its memory capped, not on an
  RTX 3060. Ampere kernels differ. Phase 3 measures the real card and this
  file is written again from those runs.
