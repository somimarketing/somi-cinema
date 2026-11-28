# The RTX 3060, measured

Phase 3 has started. This is the first app run on the card that is actually in the
workstation, rather than on an L40S with its memory capped to imitate one.

Source: `docs/somi/vram-3060.json`, written by `tools/somi_measure.py`.
Regenerate with:

```
python tools/somi_measure.py somi-h3-video --variant full
```

## The runs

All three on the MiniMax H3 files this machine already held. Nothing downloaded.
28 Nov 2026.

| App | Finished | Peak VRAM | Peak RAM | Committed | Seconds | Produced |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `somi-h3-video` | yes | 11.35 GiB | 30.65 GiB | 49.98 GiB | 166.8 | 793 KB mp4 |
| `somi-h3-photo` | yes | 11.40 GiB | 30.87 GiB | 48.44 GiB | 342.2 | 964 KB mp4 |
| `somi-extend-video` | yes | 11.41 GiB | 31.11 GiB | 49.27 GiB | 342.6 | 1.2 MB mp4 |

Against the lab, which ran `h3-video` on an L40S capped to 12 GB: 10.69 GB peak
VRAM and 49.22 GB RAM in 88.8 seconds for the lite version, 100.2 for the full.

`somi-h3-photo` and `somi-extend-video` take an upload, and the first run's clip
fed both: a frame of it for the photo app, the clip itself for the extender. They
cost twice the seconds of the text-only app on near-identical memory, which is the
encode of that upload and not a difference in the pipeline.

## What this settles

**The heaviest pack in the catalogue runs on this machine.** `video-h3` is the
pack `hardware.md` put in the `pagefile` tier, and all three of its apps that this
machine has files for finished. Nothing was downloaded to do it: every file was
already on the drive, hardlinked into the studio.

**The lab's RAM figure was right.** It predicted 49.22 GB for this pipeline. The
machine committed 49.98 GB. That is a 1.5 per cent error on the number the whole
`pagefile` tier was built from, which means the other 37 apps in that tier can be
trusted to the same degree until they are measured too.

**The pagefile tier is real, and it is survivable.** Physical RAM peaked at
30.65 GiB of 31.9, so about 19 GB went to the pagefile. The machine did not
thrash to a halt; it took 167 seconds. The 56 GB system-managed pagefile on the
NVMe SSD absorbed it with room to spare, which is why
[`workstation.md`](workstation.md) could drop that approval.

**This card is about 1.9 times slower than the lab's stand-in**, for the one app
both have run. 166.8 against 88.8 seconds. Two reasons the gap is expected to be this wide and
no wider:

- The text encoder is `nvfp4`, which Ampere dequantizes per matrix multiply
  instead of running natively. [`audit.md`](audit.md) predicted exactly this cost.
- The lab had its RAM physically present. This run paged 19 GB to disk.

So the rule of thumb for planning, until more apps are measured: **take the lab's
seconds and roughly double them.**

## What the numbers are, exactly

- **VRAM** is the whole card, not the process. `nvidia-smi
  --query-compute-apps=used_memory` returns `[N/A]` on a GeForce card in WDDM
  mode, which is every consumer card on a Windows desktop. The tool records both
  and falls back to the card, and says which it used in `peak_gb_source`.
  Nothing else was on the GPU during the run but the desktop compositor, so the
  figure is close to the process.
- **RAM** is the system's: physical in use, and commit charge. That is deliberate.
  A per-process RSS misses the file cache holding weights being streamed, and the
  `pagefile` tier exists for exactly those weights. `commit_peak_gb` is the number
  that decides whether this machine pages.
- **Seconds** are wall clock from submit to the file appearing, so they include
  loading 36 GB of weights from an SSD through a 12 GB card. A second run with the
  models warm would be faster, and that is worth measuring separately rather than
  quietly reporting the better number.

**VRAM lands in the same place every time.** 11.35, 11.40 and 11.41 GiB on a
12 GiB card. ComfyUI fills what it is given and offloads the rest, so the peak is
a property of the card rather than of the app, and the app shows up in the
seconds and the commit charge instead. That is worth remembering when reading any
`peak_gb` here: it is not headroom.

## Still to measure

Every other app needs a download first. The three above are all this collection
can reach.

The two the lab could not finish at 12 GB, `motion-transfer` and `upscale-video`,
are still unproven here; both need their packs first, and both should be tried
with `--lowvram` and `--reserve-vram` before anyone calls them incompatible.
