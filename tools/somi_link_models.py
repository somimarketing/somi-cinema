#!/usr/bin/env python3
"""Hardlink the models already on this machine into the studio's model folder.

SOMI.md: reuse an existing collection by hardlink, and never write into it.
`local_backend.py setup --models <dir>` points upstream's downloader at <dir>, so
<dir> must be the studio's own folder, never the curated one. The files that are
already here arrive as hardlinks: same bytes, no second copy, originals untouched.

    python tools/somi_link_models.py --to C:\\somi-studio\\models --dry-run
    python tools/somi_link_models.py --to C:\\somi-studio\\models
    python tools/somi_link_models.py --to C:\\somi-studio\\models --verify

Why a hardlink is safe here, and what --verify is for.

A hardlink is one file with two names. Writing through either name changes the
one file, so the question "can the studio modify the original?" is a real one and
it has three answers:

1. ComfyUI only reads model files. It has no code path that writes one.
2. Upstream's downloader skips any file that already exists (`missing()` in
   local_backend.py) so it never opens a hardlinked file at all, and when it does
   write a new file it downloads to .incoming and moves it into place. A move
   replaces a directory entry; it does not write through one.
3. Which leaves proof. --verify re-reads every original and compares size,
   modification time and link count against the manifest written when the links
   were made. Run it after any session that could have written models.

Link count 2 is the normal, healthy state for a linked file: the original name and
the studio's name. A count of 1 on the studio side means the link was replaced by
a copy, which is the thing worth knowing about.

MIT, copyright 2026 Sammir Femat (neuregex). Part of SOMI FX.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

GB = 1_000_000_000
MANIFEST = ".somi-hardlinks.json"


def pack_wanted(repo: Path) -> dict[str, dict]:
    """Every file any pack asks for, by lowercase base name.

    Both variants are included: a collection assembled by hand holds whichever
    quantization its owner chose, and either one is worth linking.
    """
    wanted: dict[str, dict] = {}
    for path in sorted((repo / "packs").glob("*.json")):
        if path.name == "index.json":
            continue
        pack = json.loads(path.read_text(encoding="utf-8"))
        for model in pack.get("models", []):
            name = model.get("name") or Path(str(model.get("file", ""))).name
            entry = wanted.setdefault(name.lower(), {
                "name": name, "dir": model.get("dir"), "gb": model.get("gb"), "packs": [],
            })
            entry["packs"].append(pack["pack"])
    return wanted


def find_sources(roots: list[Path]) -> dict[str, Path]:
    """Model files on disk, by lowercase base name. First root wins."""
    found: dict[str, Path] = {}
    for root in roots:
        for dirpath, dirnames, filenames in os.walk(root):
            dirnames[:] = [d for d in dirnames if d not in ("__pycache__", ".incoming")]
            for filename in filenames:
                if Path(filename).suffix.lower() not in {
                    ".safetensors", ".ckpt", ".pt", ".pth", ".bin", ".gguf", ".sft",
                }:
                    continue
                found.setdefault(filename.lower(), Path(dirpath) / filename)
    return found


def stat_of(path: Path) -> dict:
    info = path.stat()
    return {
        "bytes": info.st_size,
        "mtime_ns": info.st_mtime_ns,
        "links": links_of(path),
    }


def links_of(path: Path) -> int:
    """Hardlink count. st_nlink is 0 on Windows in some Python builds, so ask the
    filesystem directly when it is."""
    count = path.stat().st_nlink
    if count:
        return count
    if sys.platform != "win32":
        return count
    try:
        import ctypes
        from ctypes import wintypes

        class ByHandleFileInformation(ctypes.Structure):
            _fields_ = [
                ("dwFileAttributes", wintypes.DWORD),
                ("ftCreationTime", wintypes.FILETIME),
                ("ftLastAccessTime", wintypes.FILETIME),
                ("ftLastWriteTime", wintypes.FILETIME),
                ("dwVolumeSerialNumber", wintypes.DWORD),
                ("nFileSizeHigh", wintypes.DWORD),
                ("nFileSizeLow", wintypes.DWORD),
                ("nNumberOfLinks", wintypes.DWORD),
                ("nFileIndexHigh", wintypes.DWORD),
                ("nFileIndexLow", wintypes.DWORD),
            ]

        kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
        handle = kernel32.CreateFileW(
            str(path), 0, 0x1 | 0x2 | 0x4, None, 3, 0x02000000, None)
        if handle == -1:
            return 0
        try:
            info = ByHandleFileInformation()
            if not kernel32.GetFileInformationByHandle(handle, ctypes.byref(info)):
                return 0
            return int(info.nNumberOfLinks)
        finally:
            kernel32.CloseHandle(handle)
    except Exception:
        return 0


def verify(target: Path) -> int:
    path = target / MANIFEST
    if not path.is_file():
        print(f"no manifest at {path}: nothing was linked from here", file=sys.stderr)
        return 1
    manifest = json.loads(path.read_text(encoding="utf-8"))
    bad = 0
    for row in manifest["links"]:
        source = Path(row["source"])
        if not source.exists():
            print(f"  GONE      {source}")
            bad += 1
            continue
        now = stat_of(source)
        changed = []
        if now["bytes"] != row["bytes"]:
            changed.append(f"size {row['bytes']} -> {now['bytes']}")
        if now["mtime_ns"] != row["mtime_ns"]:
            changed.append("modification time")
        if changed:
            print(f"  CHANGED   {source.name}: {', '.join(changed)}")
            bad += 1
            continue
        link = target / row["dir"] / row["name"]
        if not link.exists():
            print(f"  UNLINKED  {row['name']}: the studio's copy is gone")
            bad += 1
        elif now["links"] and now["links"] < 2:
            print(f"  COPIED    {row['name']}: link count {now['links']}, "
                  "so the studio's name is a separate file now")
            bad += 1
        else:
            print(f"  ok        {row['name']}")
    print()
    if bad:
        print(f"{bad} of {len(manifest['links'])} need attention.")
    else:
        print(f"All {len(manifest['links'])} originals unchanged, every link intact.")
    return 1 if bad else 0


def main(argv: list[str] | None = None) -> int:
    repo = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--to", required=True, help="the studio's model folder")
    parser.add_argument("--from", dest="sources", action="append", default=[],
                        metavar="DIR", help="a collection to link from; repeatable")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--verify", action="store_true",
                        help="re-check the originals against the manifest and stop")
    args = parser.parse_args(argv)

    target = Path(args.to)
    if args.verify:
        return verify(target)

    if args.sources:
        roots = [Path(s) for s in args.sources]
    else:
        sys.path.insert(0, str(repo / "tools"))
        from somi_reuse import discover_roots
        roots = [path for path, _ in discover_roots(None)]
    roots = [r for r in roots if r.is_dir()]
    if not roots:
        print("no collection to link from; pass one with --from", file=sys.stderr)
        return 1

    # A hardlink cannot cross volumes, and that is the one failure worth catching
    # before anything is created rather than halfway through.
    target.mkdir(parents=True, exist_ok=True)
    target_drive = target.resolve().drive.lower()
    wanted = pack_wanted(repo)
    sources = find_sources(roots)

    plan, skipped, cross = [], [], []
    for key, source in sorted(sources.items()):
        entry = wanted.get(key)
        if not entry:
            skipped.append(source)
            continue
        if source.resolve().drive.lower() != target_drive:
            cross.append(source)
            continue
        plan.append((entry, source))

    print(f"{len(sources)} model files in {len(roots)} collection(s); "
          f"{len(plan)} wanted by a pack, {len(skipped)} wanted by none.")
    if cross:
        print(f"{len(cross)} on another volume, so they cannot be hardlinked:")
        for source in cross:
            print(f"  {source}")
    print()

    links, created, existing = [], 0, 0
    for entry, source in plan:
        dest = target / entry["dir"] / entry["name"]
        state = "exists"
        if not args.dry_run:
            dest.parent.mkdir(parents=True, exist_ok=True)
            if not dest.exists():
                try:
                    os.link(source, dest)
                    state = "linked"
                except OSError as error:
                    print(f"  !  {entry['name']}: {error}")
                    continue
        elif not dest.exists():
            state = "would link"
        if state in ("linked", "would link"):
            created += 1
        else:
            existing += 1
        info = stat_of(source)
        links.append({
            "name": entry["name"], "dir": entry["dir"], "gb": entry["gb"],
            "source": str(source), "packs": sorted(set(entry["packs"])),
            **info,
        })
        print(f"  {state:10s} {entry['dir']}/{entry['name']}  {info['bytes'] / GB:.2f} GB"
              f"  links={info['links'] or '?'}")

    total = sum(row["bytes"] for row in links) / GB
    print()
    print(f"{created} to link, {existing} already there, {total:.2f} GB reused, 0 GB copied.")
    if args.dry_run:
        print("Dry run: nothing was created.")
        return 0

    (target / MANIFEST).write_text(
        json.dumps({"target": str(target), "links": links}, indent=1) + "\n",
        encoding="utf-8")
    print(f"Manifest: {target / MANIFEST}")
    print("Check the originals at any time with --verify.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
