# The RTX 3060, measured

Phase 3 has started. This is the first app run on the card that is actually in the
workstation, rather than on an L40S with its memory capped to imitate one.

Source: `docs/somi/vram-3060.json`, written by `tools/somi_measure.py`.
Regenerate with:

```
python tools/somi_measure.py somi-h3-video --variant full
```

## The runs

Ten apps, all finished, nothing refused by the card. 28 Nov 2026.

| App | Variant | Peak VRAM | Peak RAM | Committed | Seconds |
| --- | --- | ---: | ---: | ---: | ---: |
| `remove-bg` | full | 5.46 GiB | 20.02 GiB | 36.11 GiB | 3.3 |
| `depth-map` | full | 3.47 GiB | 18.8 GiB | 33.74 GiB | 3.5 |
| `upscale` | lite | 5.93 GiB | 23.23 GiB | 37.52 GiB | 7.6 |
| `video-remove-bg` | full | 8.53 GiB | 22.1 GiB | 40.33 GiB | 41.6 |
| `styles` | lite | 11.11 GiB | 21.06 GiB | 42.18 GiB | 66.7 |
| `style-reference` | lite | 11.38 GiB | 21.71 GiB | 43.49 GiB | 106.7 |
| `somi-h3-video` | full | 11.35 GiB | 30.65 GiB | 49.98 GiB | 166.8 |
| `upscale-video` | lite | 9.6 GiB | 24.92 GiB | 43.14 GiB | 322.4 |
| `somi-h3-photo` | full | 11.4 GiB | 30.87 GiB | 48.44 GiB | 342.2 |
| `somi-extend-video` | full | 11.41 GiB | 31.11 GiB | 49.27 GiB | 342.6 |

Inputs: the repository ships no test assets, so the H3 clip fed everything that
takes an upload, and a frame of it fed everything that takes an image.

## The lab was wrong about `upscale-video`

`hardware.md` lists it as one of two apps that **fail at 12 GB in both versions**.
It finished here in 322.4 seconds and peaked at **9.6 GiB**, two and a half GiB
under the card, turning an 864 by 480 clip into 1728 by 960.

Read that carefully before promoting it. The lab's own note said the problem was
that "its frame activations do not fit the card" and that "fewer frames per batch
should carry it". This clip is 56 frames at 2.3 seconds, which is a small batch,
so the result confirms the lab's diagnosis rather than contradicting it: the app
is not incompatible with the card, it is sensitive to clip length. Where it gives
out is still unmeasured, and a longer clip is the next thing to try.

`motion-transfer`, the other failure, needs `video-wan` and is still untested.

## What this settles

**The heaviest pack in the catalogue runs on this machine.** `video-h3` is in the
`pagefile` tier and all three of its reachable apps finished, with nothing
downloaded for them.

**The lab's figures hold where they can be compared.** It predicted 49.22 GB of
RAM for the H3 pipeline; the machine committed 49.98, a 1.5 per cent error. It
measured 11.10 GB of VRAM for `styles` lite; this card peaked at 11.11. Two
independent numbers landing that close means the lab's map can be trusted for the
apps nobody has run here yet.

**The pagefile tier is real and survivable.** Physical RAM peaked at 31.11 GiB of
31.9 on the heaviest run, so roughly 19 GB went to the pagefile, and it still
finished in under six minutes. The 56 GB system-managed pagefile on the NVMe SSD
absorbed it, which is why [`workstation.md`](workstation.md) could drop that
approval.

**Roughly double the lab's seconds.** `h3-video` 166.8 against 88.8. `styles`
66.7 against 29. Two reasons, both expected: the quantized formats this hardware
holds are `nvfp4`, which Ampere dequantizes per matrix multiply rather than
running natively, and the lab had its RAM physically present where this machine
pages.

**The light apps really are light.** `depth-map` 3.5 seconds, `remove-bg` 3.3,
`upscale` 7.6. The `in VRAM` tier is not a rounding of the others; it is a
different experience, and it is where everyday retouching work belongs.

**A correction.** An earlier draft of this file, written from the three H3 runs
alone, said VRAM "lands in the same place every time" and was "a property of the
card rather than of the app". Ten runs show that was an artefact of measuring one
pipeline three times. The real spread is 3.47 to 11.41 GiB and it tracks the tier
closely: the light utilities sit between 3 and 9 GiB with room to spare, and only
the heavy pipelines press against the card. `peak_gb` is informative after all.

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

`smooth` is reachable and unmeasured. Everything else needs a download first.

The cheapest next step by a distance is `image-flux3-lite`: 17.2 GB for 58 apps,
gated, so it needs a Hugging Face token and the licence accepted on that account.

The two the lab could not finish at 12 GB, `motion-transfer` and `upscale-video`,
are still unproven here; both need their packs first, and both should be tried
with `--lowvram` and `--reserve-vram` before anyone calls them incompatible.
