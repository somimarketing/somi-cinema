# The workstation, read

Phase 0 closed. `docs/somi/local-session.md` said the cloud session could not reach
this machine and handed the work to a local session. This is what that session
found on 28 Nov 2026, reading only.

Written from `tools/somi_inventory.ps1` and `tools/somi_reuse.py`. Nothing was
installed, downloaded, started or changed. The existing ComfyUI was not touched.

## The machine

| | |
| --- | --- |
| GPU | NVIDIA GeForce RTX 3060, 12288 MiB, driver 610.88, compute capability 8.6 |
| CPU | AMD Ryzen 5 5600X, 6 cores, 12 threads |
| RAM | 31.9 GB |
| OS | Windows 11 Home, build 26300 |

Exactly what `SOMI.md` assumed. Every hardware verdict in
[`hardware.md`](hardware.md) still stands on the hardware it was written for.

## Storage, and one correction to the plan

`docs/somi/local-session.md` puts the studio at `D:\somi-studio`. **It should go on
`C:`.** Three drives report as fixed local disks and only two of them are:

| Drive | Free | What it actually is |
| --- | ---: | --- |
| `C:` | 550.5 of 930.6 GB | KINGSTON SNV2S1000G, NVMe **SSD** |
| `D:` | 465.0 of 465.1 GB | ST500LM021-1KJ152, SATA **HDD**, 5400 rpm class |
| `G:` | 522.9 of 930.6 GB | **Google Drive**, not a disk at all |

`G:` holds `My Drive`, `Shared drives` and `Other computers`. Windows reports it as
a fixed local disk, so a drive letter alone cannot be trusted; it must never hold
models, a ComfyUI clone or a pagefile.

`D:` is empty and tempting, and it is the slowest thing in the machine. 38 of the
120 apps are in the `pagefile` tier, meaning Windows pages weights to disk during
the run. Paging to a 5400 rpm SATA drive instead of an NVMe SSD is the difference
between slow and unusable. So:

- The ComfyUI clone, the model collection and the pagefile stay on `C:`.
- `D:` is for cold storage: finished renders, archived model files.
- `G:` is for nothing this project writes.

`C:` has 550.5 GB free. The two default packs are 22.9 GB. There is room.

## The pagefile needs no change

This was expected to need approval as a Windows setting change. It does not.

| | |
| --- | --- |
| Pagefile | `C:\pagefile.sys`, 57344 MB allocated — 56 GB |
| Peak use so far | 8924 MB |
| Setting | system-managed, no explicit size |

32 GB of RAM and a 56 GB pagefile commit 88 GB. The worst measured app,
`h3-video` lite, peaks at 49.2 GB of RAM. It fits, on the SSD, today. The pagefile
is already on the right drive at the right size and **Phase 3 does not need a
system configuration change.**

## The existing ComfyUI

Comfy Desktop 2, and it is nested one level deeper than the handover assumed:

| | |
| --- | --- |
| Install | `C:\Users\offic\AppData\Local\Comfy-Desktop\ComfyUI-Installs\ComfyUI` |
| Checkout | the `ComfyUI\` directory inside it |
| Version | 0.46.3, git `cab5f4e1`, 24 Nov 2026 |
| Environment | `ComfyUI\.venv`, a `uv` environment whose home is `standalone-env` |
| Python, torch | 3.13.12, torch 2.12.1+cu130, CUDA 13.0, `cuda.is_available()` true |
| Frontend | 1.59.6, templates 0.11.118, 102 packages |
| Custom nodes | **none** |
| Model root | `C:\Users\offic\AppData\Local\Comfy-Desktop\ComfyUI-Shared\models` |
| Inputs, outputs | `ComfyUI-Shared\input`, `ComfyUI-Shared\output` |

Two things follow for Phase 2:

- **The clone is still necessary.** Upstream pins ComfyUI at `e3bee7f`; this install
  is `cab5f4e1` (v0.46.3), and neither of upstream's two pinned custom nodes is
  installed. SOMI CINEMA clones its own at the pinned commit, as decided.
- **Nothing here is in the way.** A separate clone with its own environment and its
  own `extra_model_paths.yaml` cannot disturb this install, and model reuse is by
  hardlink, which does not write into the collection.

The model root is **not** declared in `extra_model_paths.yaml`. Comfy Desktop 2
writes a per-instance config instead:

```
%APPDATA%\Comfy Desktop\instance-model-paths\inst-1794113425456.yaml
```

Anything reading this machine's model paths has to read that file. Two of our own
tools now do.

## How the MiniMax H3 clip was made

`SOMI.md` records that the operator generated a five second MiniMax H3 clip on this
card, and calls it the same thing observed twice. The workflow is on disk, so it is
now observed with its parts named:

`ComfyUI\user\default\workflows\video_minimax_h3_i2v.json` — one subgraph plus
`LoadImage`, `ResolutionSelector`, `ImageScaleToTotalPixels`, `GetImageSize` and
`SaveVideo`. It loads exactly five files, all present:

| File | GB |
| --- | ---: |
| `minimax_h3_fl2va_pruned_int8_convrot.safetensors` | 20.97 |
| `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors` | 15.69 |
| `minimax_h3_video_vae_int8_convrot.safetensors` | 2.81 |
| `minimax_h3_audio_vae_fp32.safetensors` | 0.61 |
| `minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors` | 1.96 |

Two things in that list are worth keeping.

The text encoder is `nvfp4`, the format [`audit.md`](audit.md) says is dequantized
per matrix multiply on compute capability 8.6 rather than run natively. So the
heaviest app in the catalogue has already run on this card **in the slower of the
two quantization formats**, and finished. That is a floor under the hardware
argument, not a ceiling.

The 8-step turbo LoRA is `fl2v`. Upstream's `video-h3` pack ships the `ref2v`
turbo LoRA, for `reshoot`, and no `fl2v` one. So the operator is running an
8-step path that upstream's packs do not offer for `h3-video`. Whether that
belongs upstream is a question for Phase 3, once it has been timed here.

## What can run with nothing downloaded

Full report: [`local-models.md`](local-models.md), regenerate with
`python tools/somi_reuse.py`.

10 model files, 68.08 GB. Against every pack manifest, by name and by size:

| | |
| --- | --- |
| Files a pack asks for | 7 of 10 |
| Packs complete | none |
| Apps runnable today | **3** — `extend-video`, `h3-photo`, `h3-video` |
| Apps needing no models | 2 — `smoke`, `smoke-invert` |

Those three run `mixed`: some files in the full format, some in the lite one. That
works, because a lite copy is a drop-in for the node that loads it. All three are
in `video-h3`, the `pagefile` tier — the heaviest pack in the catalogue.

**This is the opening for Phase 3.** The gate on the whole project is measuring the
real RTX 3060, and the hardest pack can be measured without downloading a byte.

Cheapest things to finish, counting the smaller copy of each missing file:

| App | Pack | Still to download |
| --- | --- | ---: |
| `style-reference` | `image-krea2` | 8.13 GB |
| `styles` | `image-krea2` | 11.43 GB |
| `reshoot` | `video-h3` | 19.20 GB |
| `angles`, `relight`, `shots`, `zooms` | `image-qwen-edit` | 27.63 GB each |

### Two near-misses worth checking before any download

Both would cut a download, and neither is proven. Phase 3 work, not claims.

- `krea2_turbo_fp8_scaled.safetensors`, 13.14 GB, is on disk. The `image-krea2`
  packs want `krea2_turbo_int8_convrot` (13.49 GB) or `krea2_turbo_nvfp4`
  (7.67 GB). `fp8_scaled` is a third quantization of the same model and is not in
  `lite/variants.json`. If the same node loads it, `styles` and `style-reference`
  cost nothing to add. If it works, that is an upstream pull request, not a local
  patch.
- `sd_xl_base_1.0.safetensors`, 6.94 GB, matches no pack. No app in the catalogue
  uses SDXL. It is the operator's own file and nothing here will touch it.

## Corrections made to our own tools

`tools/somi_inventory.ps1` reported 0 models, 0 custom nodes and 0 workflows on its
first run. It was reading the wrong places, and it is our file, so it was fixed:

- The ComfyUI path is the install directory, one above the checkout. Descends now.
- Comfy Desktop 2's model root lives in the per-instance config in `%APPDATA%`, not
  in `extra_model_paths.yaml`. Both are read now.
- `Get-ChildItem -Include` is ignored when the path has no wildcard, so every
  placeholder file and config YAML in a models directory counted as a model: 46
  files where there were 10. The extension is checked explicitly now.
- The interpreter to report is the `.venv` inside the checkout, not
  `standalone-env\python.exe`. The latter has no torch at all; the `uv`
  environment that uses it as its home is where torch 2.12.1+cu130 lives, and its
  build is what the GPU actually ran.
- **`Get-Content` and `ConvertTo-Json` together exhausted memory.** `Get-Content`
  attaches `PSPath`, `PSProvider` and `PSDrive` to the string it returns, and
  `ConvertTo-Json` serializes those note properties and recurses through the
  provider and drive objects behind them. The cost is exponential in `-Depth`.
  Measured on this machine's 1243-byte model-paths YAML:

  | `-Depth` | JSON produced |
  | ---: | --- |
  | 2 | 27,134 characters |
  | 4 | 2,257,054 characters |
  | 8 | never finished; `OutOfMemoryException` |

  Every text read goes through a `Read-Text` helper now, which joins the lines
  into a new plain string and so carries none of it. A synthetic string of the
  same length serializes fine, which is why this looked like a content problem and
  was not.
- `ConvertTo-Json` piped into `Set-Content` printed `Wrote <file>` over a
  serialization that had thrown, leaving the previous run's file in place. Each
  section is serialized separately now, and a failure is named in the file under
  `_errors` and on the console.

## The shortest route to Phase 3, and what it needs approved

Phase 3 is the gate on the project, and the three apps that already run make a
first measurement cheap. Read first, then approve or cut it down. Every figure
here was read off this machine or off upstream's own manifests.

### Why the first measurement needs no download and no custom node

Checked against upstream's `tools/object_info.json`, which holds the node classes
of a full install, the two pinned custom nodes included:

| App | Models on disk | Custom nodes it uses |
| --- | --- | --- |
| `h3-video` | all 4 | none |
| `h3-photo` | all 4 | none |
| `extend-video` | all 4 | none |
| `reshoot` | 3 of 7 | `CrossViewPrepareClip`, `CrossViewWarp` |

So the first three need core ComfyUI and nothing else. `reshoot` is the odd one
out in the same pack and is not part of this.

Cross-checked two ways: `tools/somi_reuse.py` and upstream's own
`local_backend.py download --dry-run` agree to the decimal on every pack —
22.9 GB missing for the default packs, 35.2 GB for `video-h3-lite`, 11.9 GB for
`image-krea2-lite`.

### What would be installed

Nothing on this list touches the existing ComfyUI, its environment, its nodes or
its model collection. It is a separate clone with its own `extra_model_paths.yaml`.

1. **A Python virtual environment** at `C:\somi-studio\venv`, with the PyTorch
   CUDA build for an RTX 3060. Roughly 3 GB. Nothing is installed into the
   Comfy Desktop environment.
2. **`python tools/local_backend.py setup C:\somi-studio\comfy --models C:\somi-studio\models`**, which does exactly this:
   - clones `Comfy-Org/ComfyUI` and checks out the pinned `e3bee7f`;
   - `pip install -r requirements.txt` from that clone;
   - clones `Lightricks/ComfyUI-LTXVideo` at `44c8a36b` and
     `comfyrob/ComfyUI-CrossViewWarp` at `fbb1e93c`, with their requirements;
   - `pip install comfy-api-proxy==0.1.6 aiohttp huggingface_hub[hf-xet]`;
   - writes `extra_model_paths.yaml` **inside its own clone**, pointing at
     `C:\somi-studio\models`.
3. **`npm ci`** in this repository. Two runtime packages, `@comfyorg/sdk` and
   `ajv`.

`--models` must point at `C:\somi-studio\models` and **not** at the existing
collection. Upstream's downloader writes into whatever that path is, and
`SOMI.md` forbids writing into a collection somebody maintains by hand. The
existing files arrive there as hardlinks instead: both paths are on `C:`, so a
hardlink costs no disk and leaves the originals untouched.

Disk: about 3 GB of Python packages, under 1 GB of checkouts, 0 GB for the
hardlinked models. `C:` has 560 GB free.

### What is not being asked for

- **No model download.** The first measurement needs none. Later packs are a
  separate decision, and the gated ones need a Hugging Face token and an accepted
  licence.
- **No pagefile or Windows setting change.** Already sized.
- **No change to the existing ComfyUI.**
- **No paid service and no rented GPU.** Phase 5 is untouched by this.
