#!/usr/bin/env python3
"""Which SOMI CINEMA app runs on the workstation, and which needs a cloud GPU.

    python tools/somi_hardware.py            # write docs/somi/hardware.md
    python tools/somi_hardware.py --print    # to stdout instead

The verdict comes from docs/vram-measured.json, the lab's runs with ComfyUI's
memory capped to each card size. Those are measurements. docs/vram-map.json holds
estimates derived from weight sizes, and against the measured apps its RAM figures
are 4 to 8 GB high, so this tool never decides from an estimate.

Apps are grouped in packs, and a pack is one pipeline, so the heaviest measured app
in a pack decides for every app in it. An app whose weights fit whole inside the
card is local whatever its pack does.

WORKSTATION below is the one machine SOMI CINEMA runs on. Change it there, nowhere
else. Re-run this after every lab run on the real card (phase 3).
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

WORKSTATION = {
    "name": "RTX 3060 12 GB, Ryzen 5 5600X, 32 GB RAM, Windows",
    "tier": "12",          # the card size row of docs/vram-measured.json
    "ram_total_gb": 32.0,
    "ram_os_gb": 6.0,      # Windows idle, measured on the machine in phase 3
}
COMFORTABLE = 0.85         # under 85% of the usable RAM is "local", above it "tight"


def usable_ram() -> float:
    return WORKSTATION["ram_total_gb"] - WORKSTATION["ram_os_gb"]


def best_measured(runs: dict) -> tuple[str, dict] | None:
    """The variant of one app that finished on this card using the least RAM."""
    ok = [(v, r) for v, r in runs.items() if r.get("ok")]
    if not ok:
        return None
    return min(ok, key=lambda vr: vr[1].get("ram_peak_gb") or float("inf"))


def classify() -> tuple[dict, dict]:
    measured = json.loads((ROOT / "docs" / "vram-measured.json").read_text(encoding="utf-8"))
    vram_map = json.loads((ROOT / "docs" / "vram-map.json").read_text(encoding="utf-8"))
    tier, ceiling = WORKSTATION["tier"], usable_ram()
    apps = {a["id"]: a for a in vram_map["apps"]}

    packs: dict[str, list[str]] = defaultdict(list)
    for a in vram_map["apps"]:
        packs[a["pack"]].append(a["id"])

    # the heaviest measured app in each pack sets the pack's verdict
    pack_verdict = {}
    for pack, ids in packs.items():
        worst = None
        for app_id in ids:
            runs = measured["apps"].get(app_id, {}).get(tier)
            if not runs:
                continue
            best = best_measured(runs)
            ram = float("inf") if best is None else (best[1].get("ram_peak_gb") or 0.0)
            if worst is None or ram > worst["ram"]:
                worst = {"app": app_id, "ram": ram, "best": best}
        if worst is None:
            pack_verdict[pack] = {"state": "unmeasured"}
        elif worst["best"] is None:
            pack_verdict[pack] = {"state": "cloud", "why": "out of memory in every version", **worst}
        elif worst["ram"] <= ceiling * COMFORTABLE:
            pack_verdict[pack] = {"state": "local", **worst}
        elif worst["ram"] <= ceiling:
            pack_verdict[pack] = {"state": "tight", **worst}
        else:
            pack_verdict[pack] = {"state": "cloud", "why": f"needs {worst['ram']:.0f} GB of RAM", **worst}

    verdicts = {}
    for app_id, a in apps.items():
        fits_whole = a["tiers"].get(tier, {}).get("full") == "fits" and not a.get("models_optional_only")
        own = measured["apps"].get(app_id, {}).get(tier)
        if own and best_measured(own) is None:
            verdicts[app_id] = {"state": "cloud", "why": "measured: out of memory on this card", "source": "measured"}
        elif fits_whole:
            verdicts[app_id] = {"state": "local", "why": f"weights fit whole, {a['whole_gb']} GB", "source": "weights"}
        else:
            p = pack_verdict[a["pack"]]
            verdicts[app_id] = {**p, "source": "pack" if p["state"] != "unmeasured" else "none"}
    return verdicts, pack_verdict


def render() -> str:
    verdicts, pack_verdict = classify()
    vram_map = json.loads((ROOT / "docs" / "vram-map.json").read_text(encoding="utf-8"))
    apps = {a["id"]: a for a in vram_map["apps"]}
    counts = defaultdict(int)
    for v in verdicts.values():
        counts["local" if v["state"] in ("local", "tight") else v["state"]] += 1

    out = [
        "# Local or cloud, app by app",
        "",
        f"Written by `tools/somi_hardware.py`. Workstation: {WORKSTATION['name']}.",
        f"Usable RAM: {usable_ram():.0f} GB of {WORKSTATION['ram_total_gb']:.0f} GB, "
        f"leaving {WORKSTATION['ram_os_gb']:.0f} GB to Windows.",
        "",
        "Source: `docs/vram-measured.json`, the lab's runs with ComfyUI's memory capped",
        "to 12 GB. Estimates in `docs/vram-map.json` are not used for the verdict: against",
        "the measured apps their RAM figures are 4 to 8 GB high.",
        "",
        f"**Local: {counts['local']} apps. Cloud: {counts['cloud']} apps.**",
        "",
        "## By pack",
        "",
        "A pack is one pipeline, so the heaviest measured app in it decides for the rest.",
        "",
        "| Pack | Apps | Measured app | Variant | Peak VRAM | Peak RAM | Seconds | Verdict |",
        "| --- | ---: | --- | --- | ---: | ---: | ---: | --- |",
    ]
    packs = defaultdict(list)
    for a in vram_map["apps"]:
        packs[a["pack"]].append(a["id"])
    for pack in sorted(packs, key=lambda p: (pack_verdict[p]["state"] != "local", p)):
        p = pack_verdict[pack]
        n = len(packs[pack])
        if p["state"] == "unmeasured":
            out.append(f"| `{pack}` | {n} | — | — | — | — | — | no models |")
            continue
        best = p.get("best")
        if best is None:
            out.append(f"| `{pack}` | {n} | `{p['app']}` | both | — | — | — | **cloud**: {p['why']} |")
            continue
        var, r = best
        state = {"local": "**local**", "tight": "local, tight", "cloud": "**cloud**"}[p["state"]]
        why = f": {p['why']}" if p["state"] == "cloud" else ""
        out += [f"| `{pack}` | {n} | `{p['app']}` | {var} | {r['peak_gb']:.2f} GB | "
                f"{(r.get('ram_peak_gb') or 0):.1f} GB | {r['seconds']:.0f} s | {state}{why} |"]

    for title, want in (("## Runs locally", ("local", "tight")), ("## Needs a cloud GPU", ("cloud",))):
        out += ["", title, ""]
        for section in ("image", "video", "audio", "utility"):
            ids = sorted(i for i, v in verdicts.items()
                         if v["state"] in want and apps[i]["section"] == section)
            if ids:
                out.append(f"**{section}** ({len(ids)}): " + ", ".join(f"`{i}`" for i in ids))
                out.append("")
    # a pack's verdict comes from one measured app. An app in that pack whose own
    # largest phase is bigger has not been shown to run: name it, do not hide it.
    risky = []
    for app_id, v in sorted(verdicts.items()):
        if v["state"] not in ("local", "tight") or v.get("source") != "pack":
            continue
        best = v.get("best")
        if not best:
            continue
        phase = apps[app_id].get("largest_phase_gb") or 0
        ref = apps[v["app"]].get("largest_phase_gb") or 0
        if phase > ref:
            risky.append((app_id, v["app"], phase, ref))
    if risky:
        out += ["", "## Local by inference, not yet measured", "",
                "These sit in a pack a measured app carried, but their own largest phase is",
                "bigger than that app's, so nothing has shown them running on this card.",
                "Phase 3 measures each one.", "",
                "| App | Carried by | Its largest phase | That app's |", "| --- | --- | ---: | ---: |"]
        for app_id, ref_id, phase, ref in risky:
            out.append(f"| `{app_id}` | `{ref_id}` | {phase:.2f} GB | {ref:.2f} GB |")

    out += [
        "",
        "## Retest before calling anything incompatible",
        "",
        "- `upscale-video` fails on 3.96 GB of weights. The weights fit; the frame",
        "  activations do not. Fewer frames per batch should carry it.",
        "- `motion-transfer` fails at 12 and 16 GB, finishes at 24 GB lite. Try",
        "  `--lowvram` and `--reserve-vram`.",
        "- `recast` and `camera-moves` sit just over the line. Closing other",
        "  applications may be enough.",
        "- Every figure was measured on an L40S with its memory capped, not on an",
        "  RTX 3060. Ampere kernels differ. Phase 3 measures the real card and this",
        "  file is written again from those runs.",
        "",
    ]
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
