#!/usr/bin/env python3
"""What the workstation already has, measured against every pack.

SOMI.md decides that SOMI XL reuses an existing model collection by
hardlink and never writes into it. Before anything can be hardlinked, somebody
has to know which files are already there and which packs they satisfy. That is
this script. It reads. It writes one report and nothing else.

    python tools/somi_reuse.py
    python tools/somi_reuse.py --models D:\\models --models E:\\other
    python tools/somi_reuse.py --json docs/somi/local-models.json \\
                               --markdown docs/somi/local-models.md

With no --models it discovers the roots the same way ComfyUI does:

1. Comfy Desktop writes a per-instance config in
   %APPDATA%\\Comfy Desktop\\instance-model-paths\\inst-*.yaml. Comfy Desktop 2
   keeps the model collection outside the ComfyUI directory, so this file, not
   extra_model_paths.yaml, is where the roots live on this workstation.
2. extra_model_paths.yaml beside a ComfyUI checkout, if one exists.
3. <comfy>/models.

Sizes in a pack manifest are decimal GB: 20.97 GB is 20.97e9 bytes, which is
19.53 GiB on disk. Comparing a manifest figure against a GiB reading makes every
file look 7 per cent short, so everything here is bytes until it is printed.

MIT, copyright 2026 Sammir Femat (neuregex). Part of SOMI XL.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from collections import defaultdict
from pathlib import Path

GB = 1_000_000_000
MODEL_SUFFIXES = {
    ".safetensors", ".ckpt", ".pt", ".pth", ".bin", ".gguf", ".onnx", ".sft",
}
# A manifest gb is rounded to two places, and a repo may reupload a file with
# padded metadata, so a match is a match within this much.
SIZE_TOLERANCE = 0.03


# --- finding the model roots -------------------------------------------------


def _yaml_base_paths(text: str) -> list[str]:
    """Pull every base_path out of a ComfyUI model-paths YAML.

    Deliberately not a YAML parse: PyYAML is not a dependency of this
    repository and the only key that matters here is base_path.
    """
    out = []
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("#") or not line.startswith("base_path:"):
            continue
        value = line.split(":", 1)[1].strip().strip("'\"")
        if value:
            out.append(value)
    return out


def discover_roots(comfy: Path | None) -> list[tuple[Path, str]]:
    """Model roots this machine actually uses, each with where it came from."""
    found: list[tuple[Path, str]] = []

    appdata = os.environ.get("APPDATA")
    if appdata:
        instance_dir = Path(appdata) / "Comfy Desktop" / "instance-model-paths"
        if instance_dir.is_dir():
            for cfg in sorted(instance_dir.glob("inst-*.yaml")):
                try:
                    text = cfg.read_text(encoding="utf-8", errors="replace")
                except OSError:
                    continue
                for base in _yaml_base_paths(text):
                    # The file name carries an instance id, which is a machine
                    # identifier, so the origin names the kind of file, not the file.
                    found.append((Path(base), "Comfy Desktop instance config"))

    if comfy:
        extra = comfy / "extra_model_paths.yaml"
        if extra.is_file():
            try:
                for base in _yaml_base_paths(extra.read_text(encoding="utf-8", errors="replace")):
                    found.append((Path(base), "extra_model_paths.yaml"))
            except OSError:
                pass
        if (comfy / "models").is_dir():
            found.append((comfy / "models", "ComfyUI models directory"))

    seen: set[str] = set()
    roots: list[tuple[Path, str]] = []
    for path, origin in found:
        key = str(path).rstrip("\\/").lower()
        if key in seen or not path.is_dir():
            continue
        seen.add(key)
        roots.append((path, origin))
    return roots


def scan(roots: list[tuple[Path, str]]) -> dict[str, list[dict]]:
    """Every model-shaped file under every root, keyed by lowercase basename.

    Keyed by basename because that is what a ComfyUI loader node stores and what
    a pack manifest names. The directory it sits in is reported but not matched
    on: a file in the right place under a different name is useless, and the
    same file under the right name in the wrong folder is a one-line fix.
    """
    by_name: dict[str, list[dict]] = defaultdict(list)
    for root, origin in roots:
        for dirpath, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if d != "__pycache__"]
            for filename in filenames:
                if Path(filename).suffix.lower() not in MODEL_SUFFIXES:
                    continue
                full = Path(dirpath) / filename
                try:
                    size = full.stat().st_size
                except OSError:
                    continue
                by_name[filename.lower()].append({
                    "path": str(full),
                    "bytes": size,
                    "root": str(root),
                    "root_origin": origin,
                    "subdir": str(Path(dirpath).relative_to(root)).replace("\\", "/"),
                })
    return by_name


# --- what the packs and apps ask for ----------------------------------------


def load_packs(repo: Path) -> dict[str, dict]:
    packs = {}
    for path in sorted((repo / "packs").glob("*.json")):
        if path.name == "index.json":
            continue
        packs[path.stem] = json.loads(path.read_text(encoding="utf-8"))
    return packs


def load_apps(repo: Path) -> dict[str, dict]:
    apps = {}
    for path in sorted((repo / "apps").glob("*/app.json")):
        apps[path.parent.name] = json.loads(path.read_text(encoding="utf-8"))
    return apps


def load_variants(repo: Path) -> dict[str, dict]:
    """full file base name -> the smaller copy the same ComfyUI node loads.

    `lite/variants.json` is upstream's own mapping, the one `server/registry.ts`
    attaches to each model and `tools/catalog.py` builds the `-lite` packs from.
    Reading it here rather than guessing from a `-lite` pack's file list keeps
    one source of truth for what substitutes for what.
    """
    path = repo / "lite" / "variants.json"
    if not path.is_file():
        return {}
    return json.loads(path.read_text(encoding="utf-8")).get("variants", {})


def entry_name(model: dict) -> str:
    """A pack entry carries name; an app.json entry carries only file."""
    name = model.get("name") or Path(str(model.get("file", ""))).name
    return name


def classify(model: dict, on_disk: dict[str, list[dict]]) -> tuple[str, dict | None]:
    """present, wrong-size or missing, and the best candidate behind it."""
    name = entry_name(model)
    candidates = on_disk.get(name.lower())
    if not candidates:
        return "missing", None
    want = float(model.get("gb") or 0) * GB
    if not want:
        return "present", candidates[0]
    best = min(candidates, key=lambda c: abs(c["bytes"] - want))
    # A manifest rounds gb to two places, so any figure can be off by up to
    # 0.005 GB whatever the file's size. For a large file the percentage is the
    # binding limit; for a tiny one the rounding is. mediapipe_face_fp32 is
    # 0.0054 GB on disk and 0.01 in the manifest: 46 per cent apart, and the same
    # file.
    allowed = max(want * SIZE_TOLERANCE, 0.0051 * GB)
    if abs(best["bytes"] - want) <= allowed:
        return "present", best
    return "wrong-size", best


# --- the report --------------------------------------------------------------


def build(repo: Path, roots: list[tuple[Path, str]]) -> dict:
    on_disk = scan(roots)
    packs = load_packs(repo)
    apps = load_apps(repo)
    variants = load_variants(repo)

    pack_report: dict[str, dict] = {}
    for pack_id, pack in sorted(packs.items()):
        models = pack.get("models", [])
        rows = []
        for model in models:
            state, hit = classify(model, on_disk)
            rows.append({
                "name": entry_name(model),
                "dir": model.get("dir"),
                "gb": model.get("gb"),
                "repo": model.get("repo"),
                "license": model.get("license"),
                "gated": bool(model.get("gated")),
                "state": state,
                "path": hit["path"] if hit else None,
                "on_disk_gb": round(hit["bytes"] / GB, 2) if hit else None,
            })
        present = [r for r in rows if r["state"] == "present"]
        missing = [r for r in rows if r["state"] != "present"]
        pack_report[pack_id] = {
            "pack": pack_id,
            "variant": pack.get("variant", "full"),
            "apps": pack.get("apps", []),
            "download_gb": pack.get("download_gb"),
            "needs_hf_token": bool(pack.get("needs_hf_token")),
            "models_total": len(rows),
            "models_present": len(present),
            "have_gb": round(sum(r["gb"] or 0 for r in present), 2),
            "still_to_download_gb": round(sum(r["gb"] or 0 for r in missing), 2),
            "complete": bool(rows) and not missing,
            "models": rows,
        }

    # An app is what the operator actually runs, and an app's own models[] is
    # narrower than its pack: h3-video needs four files, its pack downloads
    # eight because reshoot shares the pack. So the app verdict is computed from
    # app.json.
    #
    # Upstream runs an app as full or lite, and a lite run loads the smaller copy
    # of each file from lite/variants.json. A collection assembled by hand is
    # usually neither: one file in the full format, another in the lite one. That
    # mixture still runs, because the lite copy is a drop-in for the same node.
    # So each file is satisfied by either copy, and `variant_needed` says which
    # way the app would have to run.
    app_report: dict[str, dict] = {}
    for app_id, app in sorted(apps.items()):
        rows = []
        for model in app.get("models") or []:
            full_name = entry_name(model)
            state, hit = classify(model, on_disk)
            lite = variants.get(full_name)
            lite_state, lite_hit = "none", None
            if lite:
                lite_entry = {"name": Path(lite["file"]).name, "gb": lite.get("gb")}
                lite_state, lite_hit = classify(lite_entry, on_disk)
            satisfied_by = (
                "full" if state == "present"
                else "lite" if lite_state == "present"
                else None
            )
            rows.append({
                "name": full_name,
                "gb": model.get("gb"),
                "state": state,
                "on_disk_gb": round(hit["bytes"] / GB, 2) if hit else None,
                "lite_name": Path(lite["file"]).name if lite else None,
                "lite_state": lite_state,
                "lite_on_disk_gb": (
                    round(lite_hit["bytes"] / GB, 2) if lite_hit else None),
                "satisfied_by": satisfied_by,
            })
        missing = [r for r in rows if r["satisfied_by"] is None]
        used = {r["satisfied_by"] for r in rows if r["satisfied_by"]}
        app_report[app_id] = {
            "id": app_id,
            "name": app.get("name"),
            "section": app.get("section"),
            "pack": app.get("pack"),
            "status": app.get("status"),
            "models_total": len(rows),
            "models_present": len(rows) - len(missing),
            "runnable_now": not missing,
            "needs_no_models": not rows,
            # how the app would have to be run with what is on disk today
            "variant_needed": (
                None if missing or not rows
                else "full" if used == {"full"}
                else "lite" if used == {"lite"}
                else "mixed"
            ),
            # cheapest way to finish it: the smaller copy of each missing file
            "still_to_download_gb": round(sum(r["gb"] or 0 for r in missing), 2),
            "still_to_download_lite_gb": round(sum(
                (variants.get(r["name"], {}).get("gb") or r["gb"] or 0)
                for r in missing), 2),
            "missing": [r["name"] for r in missing],
            "models": rows,
        }

    wanted = set()
    for pack in packs.values():
        for model in pack.get("models", []):
            wanted.add(entry_name(model).lower())
    extras = []
    for name, hits in sorted(on_disk.items()):
        if name in wanted:
            continue
        for hit in hits:
            extras.append({
                "name": Path(hit["path"]).name,
                "gb": round(hit["bytes"] / GB, 2),
                "subdir": hit["subdir"],
                "path": hit["path"],
            })

    files_total = sum(len(v) for v in on_disk.values())
    bytes_total = sum(h["bytes"] for v in on_disk.values() for h in v)
    return {
        "roots": [{"path": str(p), "origin": o} for p, o in roots],
        "on_disk": {
            "files": files_total,
            "gb": round(bytes_total / GB, 2),
            "matched_by_a_pack": files_total - len(extras),
        },
        "packs": pack_report,
        "apps": app_report,
        "extras": extras,
    }


def anonymise(path: str) -> str:
    """Swap the user profile for the environment variable that stands for it.

    The markdown is committed to a public repository, so it must not carry a home
    directory. The variables are not a redaction: they are what Windows resolves
    these paths from, so the result is still a path somebody can paste. The JSON
    keeps the literal paths and is gitignored.
    """
    text = str(path)
    for var in ("LOCALAPPDATA", "APPDATA", "USERPROFILE"):
        value = os.environ.get(var)
        if value and text.lower().startswith(value.lower()):
            return f"%{var}%" + text[len(value):]
    return text


def markdown(report: dict) -> str:
    out: list[str] = []
    w = out.append
    w("# What this workstation already has")
    w("")
    w("Written by `tools/somi_reuse.py`. It compares every file in the existing")
    w("model collection against every pack manifest, by name and by size. Sizes are")
    w("decimal GB, as the manifests are.")
    w("")
    w("Model roots read:")
    w("")
    for root in report["roots"]:
        w(f"- `{anonymise(root['path'])}` — {root['origin']}")
    w("")
    disk = report["on_disk"]
    w(f"{disk['files']} model files, {disk['gb']} GB. "
      f"{disk['matched_by_a_pack']} of them are files a pack asks for.")
    w("")

    w("## Packs")
    w("")
    w("`Have` counts only files already on disk at the right size. `To download` is")
    w("what is left of that pack. A complete pack needs no download at all.")
    w("")
    w("| Pack | Apps | Models | Have | Have GB | To download GB | Complete |")
    w("| --- | ---: | ---: | ---: | ---: | ---: | --- |")
    for pack in report["packs"].values():
        w(f"| `{pack['pack']}` | {len(pack['apps'])} | {pack['models_total']} | "
          f"{pack['models_present']} | {pack['have_gb']} | "
          f"{pack['still_to_download_gb']} | {'yes' if pack['complete'] else '—'} |")
    w("")

    complete = [p for p in report["packs"].values() if p["complete"]]
    if complete:
        w("### Packs already complete")
        w("")
        for pack in complete:
            apps = ", ".join(f"`{a}`" for a in pack["apps"])
            w(f"- **`{pack['pack']}`** — {pack['download_gb']} GB that does not need "
              f"downloading. Serves {apps}.")
        w("")

    runnable = [a for a in report["apps"].values()
                if a["runnable_now"] and not a["needs_no_models"]]
    free = [a for a in report["apps"].values() if a["needs_no_models"]]
    w("## Apps that can run with nothing downloaded")
    w("")
    if runnable:
        w(f"{len(runnable)} apps have every file they need already on disk, in the full")
        w("format or in the smaller copy the same ComfyUI node loads. `Run as` is how")
        w("the app has to be started: `mixed` means some of its files are the full")
        w("build and some are the lite one, which runs, because a lite copy is a")
        w("drop-in for the node that loads it.")
        w("")
        w("| App | Section | Pack | Models | Run as |")
        w("| --- | --- | --- | ---: | --- |")
        for app in runnable:
            w(f"| `{app['id']}` | {app['section']} | `{app['pack']}` | "
              f"{app['models_total']} | {app['variant_needed']} |")
    else:
        w("None. Every app with models is missing at least one file.")
    w("")
    if free:
        names = ", ".join(f"`{a['id']}`" for a in free)
        w(f"{len(free)} apps need no model files at all: {names}.")
        w("")

    near = sorted(
        (a for a in report["apps"].values()
         if not a["runnable_now"] and a["models_present"]),
        key=lambda a: a["still_to_download_gb"],
    )
    if near:
        w("## Apps part of the way there")
        w("")
        w("Some of what these need is on disk. The GB columns are only what is still")
        w("missing, so this is the cheapest list to finish. `Lite GB` takes the")
        w("smaller copy of each missing file where one exists.")
        w("")
        w("| App | Pack | Have | Of | Full GB | Lite GB |")
        w("| --- | --- | ---: | ---: | ---: | ---: |")
        for app in near[:40]:
            w(f"| `{app['id']}` | `{app['pack']}` | {app['models_present']} | "
              f"{app['models_total']} | {app['still_to_download_gb']} | "
              f"{app['still_to_download_lite_gb']} |")
        w("")

    if report["extras"]:
        w("## On disk, asked for by no pack")
        w("")
        w("These are the operator's own files. Nothing in this repository will touch")
        w("them. They are listed because a near-miss name here usually means a")
        w("different quantization of a file a pack does want.")
        w("")
        w("| File | GB | Folder |")
        w("| --- | ---: | --- |")
        for extra in report["extras"]:
            w(f"| `{extra['name']}` | {extra['gb']} | `{extra['subdir']}` |")
        w("")
    return "\n".join(out) + "\n"


def write(path: Path, text: str) -> None:
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        handle.write(text)


def main(argv: list[str] | None = None) -> int:
    repo = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--models", action="append", default=[], metavar="DIR",
                        help="a model root to scan; repeatable. Skips discovery.")
    parser.add_argument("--comfy", default=os.environ.get("COMFY_DIR"),
                        help="a ComfyUI checkout, for extra_model_paths.yaml and models/")
    # The JSON keeps every absolute path, so it is gitignored: this repository is
    # public. The markdown is the part that gets committed.
    parser.add_argument("--json", dest="json_out",
                        default=str(repo / "docs" / "somi" / "local-models.json"))
    parser.add_argument("--markdown", dest="md_out",
                        default=str(repo / "docs" / "somi" / "local-models.md"))
    args = parser.parse_args(argv)

    if args.models:
        roots = [(Path(m), "given with --models") for m in args.models]
        roots = [(p, o) for p, o in roots if p.is_dir()]
    else:
        roots = discover_roots(Path(args.comfy) if args.comfy else None)

    if not roots:
        print("No model root found. Pass one with --models.", file=sys.stderr)
        return 1

    report = build(repo, roots)
    # newline="\n" because .gitattributes is `text=auto eol=lf`: writing CRLF on
    # Windows leaves the file permanently modified in the working tree after every
    # regeneration, for no change in content.
    write(Path(args.json_out), json.dumps(report, indent=1) + "\n")
    write(Path(args.md_out), markdown(report))

    disk = report["on_disk"]
    print(f"{disk['files']} model files, {disk['gb']} GB, in {len(roots)} root(s).")
    for pack in report["packs"].values():
        if pack["models_present"]:
            flag = "complete" if pack["complete"] else (
                f"{pack['still_to_download_gb']} GB still to download")
            print(f"  {pack['pack']:<22} {pack['models_present']}/{pack['models_total']}"
                  f"  {flag}")
    runnable = [a for a in report["apps"].values()
                if a["runnable_now"] and not a["needs_no_models"]]
    print(f"{len(runnable)} apps runnable with nothing downloaded: "
          f"{', '.join(a['id'] for a in runnable) or '—'}")
    print(f"Wrote {args.md_out}")
    print(f"Wrote {args.json_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
