# The RTX 3060, measured

Phase 3 has started. This is the first app run on the card that is actually in the
workstation, rather than on an L40S with its memory capped to imitate one.

Source: `docs/somi/vram-3060.json`, written by `tools/somi_measure.py`.
Regenerate with:

```
python tools/somi_measure.py somi-h3-video --variant full
```

## The first run

`somi-h3-video`, a two second clip with sound from a prompt, on the MiniMax H3
files this machine already held. 28 Nov 2026.

| | Lab, L40S capped to 12 GB | **This RTX 3060** |
| --- | ---: | ---: |
| Finished | yes | **yes** |
| Peak VRAM | 10.69 GB (lite) · 11.27 GB (full) | **11.35 GiB** of 12 |
| Peak RAM | 49.22 GB (lite) | **30.65 GiB** physical, **49.98 GiB** committed |
| Seconds | 88.8 (lite) · 100.2 (full) | **166.8** |

It produced `somi-h3-video-h3-video_00001_.mp4`, 793 KB.

## What this settles

**The heaviest pack in the catalogue runs on this machine.** `video-h3` is the
pack `hardware.md` put in the `pagefile` tier, and it finished in under three
minutes. Nothing was downloaded to do it: every file was already on the drive,
hardlinked into the studio.

**The lab's RAM figure was right.** It predicted 49.22 GB for this pipeline. The
machine committed 49.98 GB. That is a 1.5 per cent error on the number the whole
`pagefile` tier was built from, which means the other 37 apps in that tier can be
trusted to the same degree until they are measured too.

**The pagefile tier is real, and it is survivable.** Physical RAM peaked at
30.65 GiB of 31.9, so about 19 GB went to the pagefile. The machine did not
thrash to a halt; it took 167 seconds. The 56 GB system-managed pagefile on the
NVMe SSD absorbed it with room to spare, which is why
[`workstation.md`](workstation.md) could drop that approval.

**This card is about 1.9 times slower than the lab's stand-in**, for this app.
166.8 against 88.8 seconds. Two reasons the gap is expected to be this wide and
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

## Still to measure

`h3-photo` and `extend-video` run on the same files and need no download. Beyond
those, every pack is a download and a decision.

The two the lab could not finish at 12 GB, `motion-transfer` and `upscale-video`,
are still unproven here; both need their packs first, and both should be tried
with `--lowvram` and `--reserve-vram` before anyone calls them incompatible.
