# The upstream architecture, as audited

Audit of [Freefield](https://github.com/neuregex/freefield) at commit `13a4012`,
27 Nov 2026, which is the commit this fork starts from. Written so that nobody has
to audit it twice.

## The shape of it

```
browser ──▶ web/ + server/ (Node 22, Comfy SDK) ──▶ gateway :8000 ──▶ comfy-api-proxy :8189 ──▶ ComfyUI :8188
            menu and forms drawn from              token check,        Comfy API v2             the GPU
            apps/*/app.json                        frees the GPU
                                                   between apps
```

12,421 lines in all.

| Part | Lines | Language | Note |
| --- | --- | --- | --- |
| `web/` | 3,347 | Vanilla JS modules | No build step. No framework. No bundler. |
| `web/app.css` | 773 | CSS | One file. The design system is 18 lines of custom properties at the top. |
| `server/` | 1,800 | TypeScript | Run directly by Node 22, no compile step. |
| `tools/` | 2,900 | Python | Build, import, validate, quantize, local backend. |
| `infra/` | 1,100 | Python | Modal, the gateway, the Docker pod. |
| `apps/` | 240 JSON files | — | 120 apps, two files each, zero code. |

Runtime dependencies: `@comfyorg/sdk` and `ajv`. That is all. Two custom ComfyUI
nodes, both pinned: `Lightricks/ComfyUI-LTXVideo` and
`comfyrob/ComfyUI-CrossViewWarp`. ComfyUI itself is pinned to `e3bee7f`.

**There is no per-app code.** One app is one folder: a manifest and a ComfyUI graph
in API format. The menu, the forms, the model downloads, the VRAM map and the tests
are all derived from the manifests. That single property is what makes a rebrand,
a new tool and a hybrid backend small jobs instead of rewrites.

## The manifest contract

`schema/app.schema.json`:

```
id, name, section (image|video|audio|utility), summary, pack, status (draft|ready)
inputs[]   type: text textarea number slider select toggle seed image video audio
           default, min, max, step, options[], gallery, multiple, paint, limits
           bind[] -> { node, field, template }        maps a control onto the graph
presets[]  -> sets[] { node, field, value }
outputs[]  -> { node, type, label }
models[]   -> { repo, file, dir, gb, phase, gated, license, optional }
custom_nodes[] -> { repo, commit }
vram       -> { peak_gb, measured_on }
```

Every control SOMI CINEMA needs for a custom tool already exists in that list:
uploads, prompts, negative prompts, model choice, aspect ratio, resolution,
duration, seed, steps, presets and reference images.

## Importing a workflow

`tools/import_workflow.py` turns any ComfyUI workflow into a draft app:

```sh
python tools/import_workflow.py wf.json --id my-app --name "My App" --section image
```

It reads `LoadImage` / `LoadVideo` / `LoadAudio` as uploads, the text of a text
encoder as the prompt, seeds, steps, latent width and height, `ResolutionSelector`
as an aspect ratio, titled primitives as sliders and toggles, and every `Save` node
as an output. Every loader file becomes a `models` entry, with its repo, size,
folder, licence and gate taken from `packs/*.json` when the file is already known.
It accepts API format or a UI workflow, converts the latter with `tools/ui2api.py`,
runs the validator on the result, and executes nothing.

A file no pack lists gets `"repo": "TODO/unknown"` and is named in the report. That
is the one thing to check by hand on every import.

## The HTTP interface

On `127.0.0.1:3000`:

| Purpose | Route |
| --- | --- |
| Every app, with its models, fit and example | `GET /api/apps` |
| An app's ComfyUI graph | `GET /api/apps/:id/workflow` |
| Start a job | `POST /api/apps/:id/run` (`?variant=lite`) |
| Watch, list | `GET /api/history`, `GET /api/history/:id` |
| Fetch a result | `GET /api/history/:id/files/:name` |
| Cancel, delete | `POST /api/history/:id/cancel`, `DELETE /api/history/:id` |
| GPU and VRAM | `GET /api/gpu?device=1`, `POST /api/gpu/wake` |
| Download packs, list licences | `GET` and `POST /api/models` |

And a command line:

```sh
npm run apps
npm run app -- create-image --set prompt="..." --file image=path --preset id --out dir --lite
npm run validate
```

That covers inspecting apps, creating and editing workflows, importing them,
submitting jobs, watching them, fetching assets, diagnosing errors and saving what
worked. **No MCP server is needed.** An MCP wrapper would add a process and a
protocol over an interface that is already complete.

## Backends

A backend is a URL and a bearer token, nothing more. Upstream runs three:

| Backend | Where | Billing |
| --- | --- | --- |
| This computer | `tools/local_backend.py serve` | none |
| Modal | `infra/modal_app.py`, `FREEFIELD_GPU=L40S` | per second, scales to zero after 10 min |
| A pod | `Dockerfile` and `infra/pod.py` on RunPod or Vast.ai | per hour the pod exists |

A pod prints `COMFY_BASE_URL` and `FREEFIELD_TOKEN` so a studio on your own machine
can drive its GPU. Local and cloud are therefore the same interface already.

Two places assume one backend per process, and both have to change for a
Local and Cloud selector:

- `server/server.ts` caches a single `Runner`.
- `server/runner.ts` writes the base URL into `process.env`, because the Comfy SDK
  reads it from there.

## Models

Models are grouped into packs by the pipeline that loads them. `packs/index.json`
says which apps each pack serves and how big it is. The default packs are
`image-flux3` (17.8 GB, 58 apps, gated) and `upscale` (5.1 GB, 6 apps): 22.9 GB for
64 apps. Every pack together is about 410 GB.

Gated repos need their licence accepted on Hugging Face and a read token:
`black-forest-labs/flux-3-image-klein-comfy` and `Lightricks/LTX-2.5` with its
IC-LoRAs.

A **lite** pack swaps some files for smaller quantized copies that the same ComfyUI
node loads, so no workflow changes and no extra custom node is needed. The formats
matter on this hardware:

| Format | On an RTX 3060 (compute capability 8.6) |
| --- | --- |
| `w4a8`, `w6a8` | Native int8 kernels. Fast. |
| `nvfp4`, `mxfp8` | Dequantized per matrix multiply. Same memory saving, slower. |

So the full `int8-convrot` files are right for image work, and the `w4a8` lite
copies are right for video.

## Reusing an existing ComfyUI

Three routes exist: `local_backend.py setup --models <dir>`, which writes
`extra_model_paths.yaml`; a Docker bind mount; or hardlinks into a dedicated
folder.

**Use hardlinks.** The first two let upstream's downloader write into a curated
collection, which mixes 23 GB of new files into a folder somebody maintains by hand
and is not reversible without a manifest.

`local_backend.py setup` clones its own ComfyUI at the pinned commit into its own
directory. An existing ComfyUI, its custom nodes, its Python environment and its
workflows are never touched.

The files the default packs need are specific quantized builds, not the common fp8
or fp16 ones, so overlap with an existing collection is probably small:

```
diffusion_models/flux3-image-klein-int8-convrot.safetensors        5.83 GB  gated
text_encoders/qwen3.5_9b_flux3_prompt_upsampler_w4a8.safetensors    6.72 GB  gated
text_encoders/qwen3vl_4b_int8_convrot.safetensors                   4.86 GB  gated
vae/flux2-vae.safetensors                                           0.34 GB  gated
detection/mediapipe_face_fp32.safetensors                           0.01 GB
background_removal/birefnet.safetensors                             0.44 GB
diffusion_models/seedvr2_3b_int8_convrot.safetensors                3.46 GB
vae/seedvr2_ema_vae_fp16.safetensors                                0.50 GB
geometry_estimation/moge_2_vitl_normal_fp16.safetensors             0.66 GB
frame_interpolation/film_net_fp16.safetensors                       0.07 GB
```

`birefnet`, `film_net_fp16` and `moge_2` were the likely matches, about 1.2 GB of
22.9 GB. The real figure needed the workstation's drive read.

**Read on 28 Nov 2026: the overlap with the default packs is zero.** Not 1.2 GB.
`background_removal`, `frame_interpolation`, `geometry_estimation` and `detection`
are all empty on the machine, so `birefnet`, `film_net_fp16` and `moge_2` are not
there either. The default packs are a full 22.9 GB download.

The guess was wrong in the useful direction, though. The collection holds 68.08 GB
of models the packs *do* want, just for other packs: the whole MiniMax H3 stack and
most of Krea 2. Three apps run today with nothing downloaded.
[`local-models.md`](local-models.md) has the file-by-file map, and
`python tools/somi_reuse.py` regenerates it.

## Localization

The language menu already offers English, Spanish and Russian, and the interface
strings are translated. The app catalogue is not: `docs/localization.md` states that
Spanish catalogue metadata keeps its English source text. Russian has a full
catalogue layer in `web/js/locales/ru-apps.js`, `ru-credits.js` and `ru-prompts.js`.

Spanish needs the same three files. The rule upstream sets and we keep: changing a
language must never change what is submitted to ComfyUI. App ids, option values,
bindings, model names and default prompts are execution data, not labels.

## What the rebrand touches

| Target | Work |
| --- | --- |
| Design tokens | 18 lines at the top of `web/app.css` |
| Theme | Dark only today. Both themes to build. |
| Type | Inter is already self-hosted. `archivo.woff2` and its token go. |
| Brand strings | 49 occurrences across 10 files, 33 of them in `i18n.js` |
| Icon | One inline SVG data URI in `index.html` |
| Studios | A presentation layer over `section` in `catalog.js` and `menu.js`. No manifest change. |

No component library to fight, no Tailwind config, no build pipeline. Also no
existing design system to inherit, so every component gets defined once.
