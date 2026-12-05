# What this workstation already has

Written by `tools/somi_reuse.py`. It compares every file in the existing
model collection against every pack manifest, by name and by size. Sizes are
decimal GB, as the manifests are.

Model roots read:

- `%LOCALAPPDATA%\Comfy-Desktop\ComfyUI-Shared\models` — Comfy Desktop instance config

10 model files, 68.08 GB. 7 of them are files a pack asks for.

## Packs

`Have` counts only files already on disk at the right size. `To download` is
what is left of that pack. A complete pack needs no download at all.

| Pack | Apps | Models | Have | Have GB | To download GB | Complete |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `audio` | 2 | 6 | 0 | 0 | 29.29 | — |
| `audio-lite` | 2 | 6 | 0 | 0 | 26.0 | — |
| `core` | 2 | 0 | 0 | 0 | 0 | — |
| `image` | 1 | 3 | 0 | 0 | 12.17 | — |
| `image-flux3` | 58 | 5 | 0 | 0 | 17.76 | — |
| `image-flux3-lite` | 58 | 5 | 0 | 0 | 17.21 | — |
| `image-krea2` | 2 | 13 | 3 | 5.96 | 17.71 | — |
| `image-krea2-lite` | 2 | 13 | 3 | 5.96 | 11.89 | — |
| `image-lite` | 1 | 3 | 0 | 0 | 8.33 | — |
| `image-moss` | 1 | 3 | 0 | 0 | 13.0 | — |
| `image-qwen-edit` | 5 | 7 | 1 | 0.25 | 31.44 | — |
| `image-qwen-edit-lite` | 5 | 7 | 1 | 0.25 | 28.17 | — |
| `upscale` | 6 | 5 | 0 | 0 | 5.13 | — |
| `upscale-lite` | 6 | 5 | 0 | 0 | 3.67 | — |
| `video-h3` | 4 | 8 | 3 | 24.39 | 51.33 | — |
| `video-h3-lite` | 4 | 8 | 3 | 19.11 | 35.18 | — |
| `video-ltx25` | 32 | 21 | 0 | 0 | 66.03 | — |
| `video-ltx25-lite` | 32 | 21 | 0 | 0 | 51.73 | — |
| `video-scail` | 1 | 7 | 0 | 0 | 28.62 | — |
| `video-scail-lite` | 1 | 7 | 0 | 0 | 22.99 | — |
| `video-wan` | 1 | 4 | 0 | 0 | 24.9 | — |
| `video-wan-camera` | 1 | 6 | 0 | 0 | 40.05 | — |
| `video-wan-camera-lite` | 1 | 6 | 0 | 0 | 27.57 | — |
| `video-wan-effects` | 4 | 32 | 0 | 0 | 45.06 | — |
| `video-wan-effects-lite` | 4 | 32 | 0 | 0 | 37.35 | — |
| `video-wan-lite` | 1 | 4 | 0 | 0 | 17.84 | — |

## Apps that can run with nothing downloaded

6 apps have every file they need already on disk, in the full
format or in the smaller copy the same ComfyUI node loads. `Run as` is how
the app has to be started: `mixed` means some of its files are the full
build and some are the lite one, which runs, because a lite copy is a
drop-in for the node that loads it.

| App | Section | Pack | Models | Run as |
| --- | --- | --- | ---: | --- |
| `extend-video` | video | `video-h3` | 4 | mixed |
| `h3-photo` | video | `video-h3` | 4 | mixed |
| `h3-video` | video | `video-h3` | 4 | mixed |
| `somi-extend-video` | video | `video-h3` | 4 | full |
| `somi-h3-photo` | video | `video-h3` | 4 | full |
| `somi-h3-video` | video | `video-h3` | 4 | full |

2 apps need no model files at all: `smoke`, `smoke-invert`.

## Apps part of the way there

Some of what these need is on disk. The GB columns are only what is still
missing, so this is the cheapest list to finish. `Lite GB` takes the
smaller copy of each missing file where one exists.

| App | Pack | Have | Of | Full GB | Lite GB |
| --- | --- | ---: | ---: | ---: | ---: |
| `style-reference` | `image-krea2` | 2 | 4 | 13.95 | 8.13 |
| `styles` | `image-krea2` | 3 | 12 | 17.25 | 11.43 |
| `reshoot` | `video-h3` | 3 | 7 | 24.19 | 19.2 |
| `angles` | `image-qwen-edit` | 1 | 5 | 30.9 | 27.63 |
| `relight` | `image-qwen-edit` | 1 | 5 | 30.9 | 27.63 |
| `shots` | `image-qwen-edit` | 1 | 5 | 30.9 | 27.63 |
| `zooms` | `image-qwen-edit` | 1 | 5 | 30.9 | 27.63 |
| `whats-next` | `image-qwen-edit` | 1 | 5 | 30.96 | 27.69 |

## On disk, asked for by no pack

These are the operator's own files. Nothing in this repository will touch
them. They are listed because a near-miss name here usually means a
different quantization of a file a pack does want.

| File | GB | Folder |
| --- | ---: | --- |
| `krea2_turbo_fp8_scaled.safetensors` | 13.14 | `diffusion_models` |
| `minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors` | 1.96 | `loras` |
| `sd_xl_base_1.0.safetensors` | 6.94 | `checkpoints` |

