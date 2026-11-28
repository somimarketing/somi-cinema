#!/usr/bin/env python3
"""How each SOMI CINEMA app behaves on the workstation, and when to send it to a cloud GPU.

    python tools/somi_hardware.py            # write docs/somi/hardware.md
    python tools/somi_hardware.py --print    # to stdout instead

The verdict comes from docs/vram-measured.json: the lab ran each base pipeline with
ComfyUI's memory capped to each card size, so `ok` says whether the run FINISHED on a
card that size. docs/vram-map.json holds estimates derived from weight sizes, and
against the measured apps its RAM figures are 4 to 8 GB high, so no verdict here comes
from an estimate.

Four tiers, because "more RAM than the machine has" is not the same as "cannot run":

  vram      the largest step fits in the card. No offload. Fast.
  ram       finished, and its RAM peak fits in physical RAM. Slower.
  pagefile  finished, but its RAM peak is above physical RAM. Windows pages the rest
            to the SSD, so it runs, much slower, and the pagefile has to be big enough.
  fails     did not finish at this card size in any version. Cloud, or retune.

Apps are grouped in packs, and a pack is one pipeline, so the heaviest measured app in
a pack decides for every app in it. An app whose weights fit whole inside the card is
`vram` whatever its pack does.

WORKSTATION below is the one machine SOMI CINEMA runs on. Change it there, nowhere else.
Re-run this after every lab run on the real card.
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

WORKSTATION = {
    "name": "RTX 3060 12 GB, Ryzen 5 5600X, 32 GB RAM, Windows",
    "tier": "12",
    "ram_total_gb": 32.0,
    "ram_os_gb": 6.0,
}
# past this many seconds at the 12 GB cap, a cloud GPU is the better default
SLOW_SECONDS = 150

TIER_LABEL = {
    "vram": "**in VRAM**",
    "ram": "RAM offload",
    "pagefile": "pagefile",
    "fails": "**fails**",
    "none": "no models",
}


def usable_ram() -> float:
    return WORKSTATION["ram_total_gb"] - WORKSTATION["ram_os_gb"]


def finished(runs: dict) -> tuple[str, dict] | None:
    """The version of one app that finished on this card using the least RAM."""
    ok = [(v, r) for v, r in runs.items() if r.get("ok")]
    return min(ok, key=lambda vr: vr[1].get("ram_peak_gb") or float("inf")) if ok else None


def tier_of(ram_peak: float) -> str:
    return "ram" if ram_peak <= usable_ram() else "pagefile"


def classify() -> tuple[dict, dict, dict]:
    measured = json.loads((ROOT / "docs" / "vram-measured.json").read_text(encoding="utf-8"))["apps"]
    vram_map = json.loads((ROOT / "docs" / "vram-map.json").read_text(encoding="utf-8"))
    card = WORKSTATION["tier"]
    apps = {a["id"]: a for a in vram_map["apps"]}

    packs: dict[str, list[str]] = defaultdict(list)
    for a in vram_map["apps"]:
        packs[a["pack"]].append(a["id"])

    pack_verdict = {}
    for pack, ids in packs.items():
        worst = None
        for app_id in ids:
            runs = measured.get(app_id, {}).get(card)
            if not runs:
                continue
            best = finished(runs)
            ram = float("inf") if best is None else (best[1].get("ram_peak_gb") or 0.0)
            if worst is None or ram > worst["ram"]:
                worst = {"app": app_id, "ram": ram, "best": best}
        if worst is None:
            pack_verdict[pack] = {"tier": "none"}
        elif worst["best"] is None:
            pack_verdict[pack] = {"tier": "fails", **worst}
        else:
            pack_verdict[pack] = {"tier": tier_of(worst["ram"]), **worst}

    verdicts = {}
    for app_id, a in apps.items():
        own = measured.get(app_id, {}).get(card)
        if own and finished(own) is None:
            verdicts[app_id] = {"tier": "fails", "source": "measured", "app": app_id,
                                "best": None, "ram": None}
        elif a["tiers"].get(card, {}).get("full") == "fits":
            verdicts[app_id] = {"tier": "vram", "source": "weights", "whole_gb": a["whole_gb"]}
        else:
            p = pack_verdict[a["pack"]]
            verdicts[app_id] = {**p, "source": "pack" if p["tier"] != "none" else "none"}
    return verdicts, pack_verdict, apps


def render() -> str:
    verdicts, pack_verdict, apps = classify()
    counts = defaultdict(int)
    for v in verdicts.values():
        counts[v["tier"]] += 1
    usable = usable_ram()
    runs_here = counts["vram"] + counts["ram"] + counts["pagefile"] + counts["none"]

    out = [
        "# How each app behaves on the workstation",
        "",
        f"Written by `tools/somi_hardware.py`. Workstation: {WORKSTATION['name']}.",
        f"Physical RAM available to a run: about {usable:.0f} GB of "
        f"{WORKSTATION['ram_total_gb']:.0f} GB, leaving {WORKSTATION['ram_os_gb']:.0f} GB to Windows.",
        "",
        "Source: `docs/vram-measured.json`. The lab ran each base pipeline with ComfyUI's",
        "memory capped to 12 GB, so `ok` in that file says the run **finished** on a card",
        "this size. Estimates in `docs/vram-map.json` are not used: against the measured",
        "apps their RAM figures are 4 to 8 GB high.",
        "",
        "## Running out of RAM is not the same as failing",
        "",
        "Upstream's own note in `docs/vram-map.md`: when the largest step does not fit,",
        "\"ComfyUI keeps part of the weights in RAM and moves them in each step; **it runs,",
        "slower**\". When the RAM peak is above physical RAM, Windows pages the rest to the",
        "SSD. It still runs, much slower, as long as the pagefile is big enough.",
        "",
        "So the question is never whether an app can run here. It is how long it takes.",
        "",
        "| Tier | Apps | What happens |",
        "| --- | ---: | --- |",
        f"| in VRAM | {counts['vram']} | The largest step fits in the card. No offload. Fast. |",
        f"| RAM offload | {counts['ram']} | Weights move between RAM and the card each step. Slower. |",
        f"| pagefile | {counts['pagefile']} | RAM peak above {usable:.0f} GB. Windows pages to the SSD. Much slower. |",
        f"| fails | {counts['fails']} | Did not finish at 12 GB in any version. |",
        "",
        f"**{runs_here} of {len(verdicts)} apps run on this machine. {counts['fails']} do not.**",
        "",
        "Cloud is therefore a choice about time and electricity, not about capability.",
        "",
        "## By pack",
        "",
        "A pack is one pipeline, so the heaviest measured app in it decides for the rest.",
        "`Pagefile` is how much paging space the run needs beyond physical RAM. An app whose",
        "own weights fit inside the card is `in VRAM` whatever its pack does here, which is",
        "why `upscale` reads **fails** while 5 of its 6 apps run in VRAM: only `upscale-video`",
        "fails.",
        "",
        "| Pack | Apps | Measured app | Version | Peak VRAM | Peak RAM | Seconds | Pagefile | Tier |",
        "| --- | ---: | --- | --- | ---: | ---: | ---: | ---: | --- |",
    ]
    order = {"vram": 0, "ram": 1, "pagefile": 2, "none": 3, "fails": 4}
    packs: dict[str, list[str]] = defaultdict(list)
    for a in apps.values():
        packs[a["pack"]].append(a["id"])
    for pack in sorted(packs, key=lambda p: (order[pack_verdict[p]["tier"]], p)):
        p = pack_verdict[pack]
        n = len(packs[pack])
        if p["tier"] == "none":
            out.append(f"| `{pack}` | {n} | — | — | — | — | — | — | no models |")
            continue
        if p["tier"] == "fails":
            out.append(f"| `{pack}` | {n} | `{p['app']}` | both | — | — | — | — | **fails** |")
            continue
        var, r = p["best"]
        ram = r.get("ram_peak_gb") or 0.0
        page = f"+{ram - usable:.0f} GB" if ram > usable else "none"
        out.append(f"| `{pack}` | {n} | `{p['app']}` | {var} | {r['peak_gb']:.2f} GB | {ram:.1f} GB | "
                   f"{r['seconds']:.0f} s | {page} | {TIER_LABEL[p['tier']]} |")

    out += ["", "## Send these to a cloud GPU by default", "",
            f"Not because they cannot run here, but because they page to disk or take over",
            f"{SLOW_SECONDS} seconds even on a GPU with the memory to hold them.", ""]
    slow = set()
    for pack, p in pack_verdict.items():
        if p["tier"] == "pagefile" or (p.get("best") and p["best"][1]["seconds"] > SLOW_SECONDS):
            slow.update(packs[pack])
    for section in ("image", "video", "audio", "utility"):
        ids = sorted(i for i in slow if apps[i]["section"] == section and verdicts[i]["tier"] != "vram")
        if ids:
            out += [f"**{section}** ({len(ids)}): " + ", ".join(f"`{i}`" for i in ids), ""]

    out += ["## Fails at 12 GB", ""]
    for app_id, v in sorted(verdicts.items()):
        if v["tier"] == "fails":
            out.append(f"- `{app_id}`")
    out += ["",
            "`upscale-video` fails with only 22 to 24 GB of RAM in use, so RAM is not its",
            "problem: its frame activations do not fit the card. Fewer frames per batch",
            "should carry it. `motion-transfer` fails at 12 and 16 GB and finishes at 24 GB",
            "lite. Both get `--lowvram` and `--reserve-vram` tried before anyone calls them",
            "incompatible.",
            ""]

    out += ["## Runs here, by tier", ""]
    for tier in ("vram", "ram", "pagefile"):
        for section in ("image", "video", "audio", "utility"):
            ids = sorted(i for i, v in verdicts.items()
                         if v["tier"] == tier and apps[i]["section"] == section)
            if ids:
                out += [f"**{TIER_LABEL[tier].strip('*')}, {section}** ({len(ids)}): "
                        + ", ".join(f"`{i}`" for i in ids), ""]

    risky = []
    for app_id, v in sorted(verdicts.items()):
        if v["tier"] in ("ram", "pagefile") and v.get("source") == "pack" and v.get("best"):
            phase = apps[app_id].get("largest_phase_gb") or 0
            ref = apps[v["app"]].get("largest_phase_gb") or 0
            if phase > ref:
                risky.append((app_id, v["app"], phase, ref))
    if risky:
        out += ["## Carried by a lighter app, not measured", "",
                "These sit in a pack a measured app carried, but their own largest step is",
                "bigger than that app's, so nothing has shown them running on this card.", "",
                "| App | Carried by | Its largest step | That app's |", "| --- | --- | ---: | ---: |"]
        out += [f"| `{a}` | `{b}` | {c:.2f} GB | {d:.2f} GB |" for a, b, c, d in risky]
        out.append("")

    out += ["## What is still unproven", "",
            "- The lab capped an L40S's memory to imitate a 12 GB card. It did not run on an",
            "  RTX 3060. Ampere kernels differ, and `nvfp4` and `mxfp8` files are dequantized",
            "  on Ampere rather than run natively, so they save memory and cost speed.",
            "- The lab ran on Linux with the RAM physically present. The `pagefile` tier",
            "  assumes Windows pages the difference to the SSD at a speed cost. That has to",
            "  be confirmed on the machine, with the pagefile sized for the largest app in",
            f"  use (the worst measured case needs about "
            f"{max((p['best'][1].get('ram_peak_gb') or 0) for p in pack_verdict.values() if p.get('best')):.0f}"
            " GB of RAM plus pagefile together).",
            "- Seconds above are L40S seconds at a memory cap, not 3060 seconds.",
            ""]
    return "\n".join(out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--print", action="store_true", dest="to_stdout")
    args = ap.parse_args()
    text = render()
    if args.to_stdout:
        print(text)
    else:
        dst = ROOT / "docs" / "somi" / "hardware.md"
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(text, encoding="utf-8")
        print(f"wrote {dst.relative_to(ROOT)}")
