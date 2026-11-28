#!/usr/bin/env python3
"""Commercial-use status of every SOMI CINEMA app, from the licences in its app.json.

    python tools/somi_licences.py            # write docs/somi/licences.md
    python tools/somi_licences.py --print    # to stdout instead

Upstream declares a licence per model file. This tool reads them and sorts each app
into one status. It reports what the model cards say. It is not legal advice, and a
community licence is not read for you: VERIFY means somebody has to read it before
the app makes a client deliverable.
"""
from __future__ import annotations

import argparse
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

OPEN = {"Apache-2.0", "MIT", "Apache-2.0 (FILM, Google Research)"}
FLAGGED = {
    "Research only, non-commercial (see model card)": ("BLOCKED", "research only, non-commercial"),
    "Not stated on the model card (its code, ModelTC/Minimax-H3-Turbo, is Apache-2.0)":
        ("UNKNOWN", "no licence stated on the model card"),
    "OpenRAIL": ("RESTRICTED", "OpenRAIL carries use restrictions"),
}
RANK = {"BLOCKED": 3, "UNKNOWN": 2, "RESTRICTED": 1, "VERIFY": 0, "OPEN": -1}


def load() -> list[dict]:
    out = []
    for path in sorted((ROOT / "apps").glob("*/app.json")):
        app = json.loads(path.read_text(encoding="utf-8"))
        status, flags, community = "OPEN", [], set()
        for model in app.get("models", []):
            licence = model.get("license", "unstated")
            if licence in FLAGGED:
                flag, why = FLAGGED[licence]
                flags.append({"status": flag, "repo": model["repo"], "why": why,
                              "optional": bool(model.get("optional"))})
                if RANK[flag] > RANK[status]:
                    status = flag
            elif licence not in OPEN:
                community.add(licence)
        if status == "OPEN" and community:
            status = "VERIFY"
        out.append({"id": app["id"], "name": app.get("name", app["id"]), "section": app.get("section", "?"),
                    "status": status, "flags": flags, "community": sorted(community)})
    return out


def render() -> str:
    apps = load()
    counts = Counter(a["status"] for a in apps)
    out = [
        "# Commercial use, app by app",
        "",
        "Written by `tools/somi_licences.py` from the `license` field of every model in",
        "every `app.json`. It reports what the model cards say. It is not legal advice.",
        "",
        "Code in this repository is MIT, copyright 2026 Sammir Femat (neuregex). Model",
        "weights are not in this repository and keep their own licences.",
        "",
        "| Status | Apps | Meaning |",
        "| --- | ---: | --- |",
        f"| OPEN | {counts['OPEN']} | Every model is Apache-2.0 or MIT. Use for client work. |",
        f"| VERIFY | {counts['VERIFY']} | A community licence applies. Read it before a client deliverable. |",
        f"| RESTRICTED | {counts['RESTRICTED']} | A model carries use restrictions. |",
        f"| UNKNOWN | {counts['UNKNOWN']} | A model states no licence. Treat as unusable for clients. |",
        f"| BLOCKED | {counts['BLOCKED']} | A model is non-commercial. Do not use for client work. |",
        "",
    ]

    for status, title, lead in (
        ("BLOCKED", "## Blocked for client work", "Do not use these to make anything a client pays for."),
        ("UNKNOWN", "## Licence unknown", "No licence on the model card. Treat as blocked until that changes."),
        ("RESTRICTED", "## Use restrictions", "OpenRAIL forbids certain uses. Read the licence."),
    ):
        rows = [a for a in apps if a["status"] == status]
        if not rows:
            continue
        out += ["", title, "", lead, ""]
        for a in rows:
            for f in a["flags"]:
                opt = " The model is optional in this app, so the app is usable without it." if f["optional"] else ""
                out.append(f"- **`{a['id']}`** — `{f['repo']}`: {f['why']}.{opt}")

    out += ["", "## Community licences to read", "",
            "Each of these is a licence somebody must read once. Most community licences",
            "allow commercial use under a revenue threshold. None of them has been read yet.",
            "", "| Licence | Apps | Covers |", "| --- | ---: | --- |"]
    by_licence = defaultdict(list)
    for a in apps:
        if a["status"] in ("VERIFY", "RESTRICTED", "UNKNOWN", "BLOCKED"):
            for licence in a["community"]:
                by_licence[licence].append(a["id"])
    for licence, ids in sorted(by_licence.items(), key=lambda kv: -len(kv[1])):
        shown = ", ".join(f"`{i}`" for i in sorted(ids)[:6])
        more = f" and {len(ids) - 6} more" if len(ids) > 6 else ""
        out.append(f"| {licence} | {len(ids)} | {shown}{more} |")

    out += ["", "## Open throughout", "",
            "Every model Apache-2.0 or MIT. Safest for client deliverables.", ""]
    for section in ("image", "video", "audio", "utility"):
        ids = sorted(a["id"] for a in apps if a["status"] == "OPEN" and a["section"] == section)
        if ids:
            out += [f"**{section}** ({len(ids)}): " + ", ".join(f"`{i}`" for i in ids), ""]
    return "\n".join(out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--print", action="store_true", dest="to_stdout")
    args = ap.parse_args()
    text = render()
    if args.to_stdout:
        print(text)
    else:
        dst = ROOT / "docs" / "somi" / "licences.md"
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(text, encoding="utf-8")
        print(f"wrote {dst.relative_to(ROOT)}")
