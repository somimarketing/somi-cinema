#!/usr/bin/env python3
"""Measure an app on the card that is actually in this machine.

Phase 3 is the gate on SOMI FX. Every verdict in docs/somi/hardware.md so far
comes from docs/vram-measured.json, which the lab produced on an L40S with its
memory capped to imitate a 12 GB card, on Linux, with the RAM physically present.
Ampere kernels differ, nvfp4 and mxfp8 are dequantized rather than run natively on
compute capability 8.6, and Windows pages to an SSD rather than having 64 GB of
RAM. So the seconds in that file are L40S seconds and the RAM peaks are Linux
peaks. This script replaces them with readings from the RTX 3060.

    python tools/somi_measure.py h3-video --variant lite
    python tools/somi_measure.py h3-video h3-photo extend-video --variant both
    python tools/somi_measure.py h3-video --variant lite --duration 2

It writes docs/somi/vram-3060.json in the same shape as docs/vram-measured.json,
so tools/somi_hardware.py can read either. It never writes to the lab's file: two
different machines belong in two different files.

What it reads, and how honestly:

- **VRAM** from nvidia-smi's per-process figure for the ComfyUI python, not the
  card total, so another program on the desktop does not inflate it.
- **RAM** from the system: total minus available. That is the whole machine, not
  the process, which is deliberate. The pagefile tier exists because offloaded
  weights land in RAM and then on disk, and a per-process RSS misses the file
  cache that holds the weights being streamed. It reads a little high, and it is
  the number that decides whether this machine pages.
- **Seconds** wall clock from submit to the file appearing.

A run that fails is recorded as a failure with its error, because "did not finish
at 12 GB" is a measurement too.

MIT, copyright 2026 Sammir Femat (neuregex). Part of SOMI FX.
"""

from __future__ import annotations

import argparse
import ctypes
import json
import re
import shutil
import subprocess
import sys
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "somi" / "vram-3060.json"
GIB = 1024 ** 3


# --- sampling ----------------------------------------------------------------


class MemoryStatusEx(ctypes.Structure):
    _fields_ = [
        ("dwLength", ctypes.c_ulong),
        ("dwMemoryLoad", ctypes.c_ulong),
        ("ullTotalPhys", ctypes.c_ulonglong),
        ("ullAvailPhys", ctypes.c_ulonglong),
        ("ullTotalPageFile", ctypes.c_ulonglong),
        ("ullAvailPageFile", ctypes.c_ulonglong),
        ("ullTotalVirtual", ctypes.c_ulonglong),
        ("ullAvailVirtual", ctypes.c_ulonglong),
        ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
    ]


def ram_in_use_gb() -> tuple[float, float]:
    """(physical in use, commit charge), both GiB. Windows only; 0 elsewhere."""
    if sys.platform != "win32":
        return (0.0, 0.0)
    status = MemoryStatusEx()
    status.dwLength = ctypes.sizeof(MemoryStatusEx)
    if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
        return (0.0, 0.0)
    phys = (status.ullTotalPhys - status.ullAvailPhys) / GIB
    commit = (status.ullTotalPageFile - status.ullAvailPageFile) / GIB
    return (phys, commit)


def vram_used_gb() -> tuple[float, float]:
    """(biggest single compute process, whole card), both GiB.

    The per-process figure is [N/A] on a GeForce card in WDDM mode, which is every
    consumer card on a Windows desktop, so on this workstation it reads 0 and the
    card total is the only real number. That is why both are recorded and why the
    report prefers the card.
    """
    smi = shutil.which("nvidia-smi")
    if not smi:
        return (0.0, 0.0)
    per_process = 0.0
    try:
        out = subprocess.run(
            [smi, "--query-compute-apps=used_memory", "--format=csv,noheader,nounits"],
            capture_output=True, text=True, timeout=10).stdout
        # "[N/A]" must not be read as a number, and neither must a pid
        values = [float(v) for v in re.findall(r"^\s*(\d+)\s*$", out, re.M)]
        if values:
            per_process = max(values) / 1024
    except Exception:
        pass
    total = 0.0
    try:
        out = subprocess.run(
            [smi, "--query-gpu=memory.used", "--format=csv,noheader,nounits"],
            capture_output=True, text=True, timeout=10).stdout
        values = [float(v) for v in re.findall(r"\d+", out)]
        if values:
            total = values[0] / 1024
    except Exception:
        pass
    return (per_process, total)


class Sampler:
    """Peak VRAM and RAM while something else runs."""

    def __init__(self, every: float = 1.0):
        self.every = every
        self.peak_vram = 0.0
        self.peak_vram_card = 0.0
        self.peak_ram = 0.0
        self.peak_commit = 0.0
        self.samples = 0
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None

    def _loop(self) -> None:
        while not self._stop.is_set():
            process, card = vram_used_gb()
            phys, commit = ram_in_use_gb()
            self.peak_vram = max(self.peak_vram, process)
            self.peak_vram_card = max(self.peak_vram_card, card)
            self.peak_ram = max(self.peak_ram, phys)
            self.peak_commit = max(self.peak_commit, commit)
            self.samples += 1
            self._stop.wait(self.every)

    def __enter__(self) -> "Sampler":
        self._thread = threading.Thread(target=self._loop, daemon=True)
        self._thread.start()
        return self

    def __exit__(self, *exc) -> None:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=5)


# --- running an app ----------------------------------------------------------


def run_once(app: str, variant: str, sets: dict[str, str], out_dir: Path,
             timeout: int, files: dict[str, str] | None = None) -> dict:
    """Submit one run through the studio's own CLI and watch the machine."""
    cmd = ["npm", "run", "--silent", "app", "--", app, "--out", str(out_dir)]
    for key, value in sets.items():
        cmd += ["--set", f"{key}={value}"]
    for key, value in (files or {}).items():
        cmd += ["--file", f"{key}={value}"]
    if variant == "lite":
        cmd.append("--lite")

    out_dir.mkdir(parents=True, exist_ok=True)
    before = {p.name for p in out_dir.iterdir()}

    print(f"  {app} {variant}: running", flush=True)
    started = time.time()
    with Sampler() as sampler:
        try:
            done = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True,
                                  timeout=timeout, shell=(sys.platform == "win32"))
            code, stdout, stderr = done.returncode, done.stdout, done.stderr
        except subprocess.TimeoutExpired:
            code, stdout, stderr = -1, "", f"no result after {timeout}s"
    seconds = round(time.time() - started, 1)

    produced = sorted({p.name for p in out_dir.iterdir()} - before)
    ok = code == 0 and bool(produced)
    # The per-process figure is unavailable on a consumer card; fall back to the
    # card total so peak_gb is always the best VRAM number there is, and say which
    # one it came from rather than leaving a silent 0.
    vram_source = "process" if sampler.peak_vram else "card"
    peak_vram = sampler.peak_vram or sampler.peak_vram_card
    row = {
        "ok": ok,
        # Paged beyond physical RAM: that is what the pagefile tier means here.
        "offloaded": bool(sampler.peak_commit > sampler.peak_ram + 1),
        "peak_gb": round(peak_vram, 2),
        "peak_gb_source": vram_source,
        "peak_gb_card": round(sampler.peak_vram_card, 2),
        "ram_peak_gb": round(sampler.peak_ram, 2),
        "commit_peak_gb": round(sampler.peak_commit, 2),
        "seconds": seconds,
        "samples": sampler.samples,
        "case": f"{app}-somi-3060",
        "files": produced,
    }
    if not ok:
        tail = (stderr or stdout or "").strip().splitlines()
        row["error"] = tail[-1][:300] if tail else f"exit {code}"
    print(f"    {'ok' if ok else 'FAILED'}  {seconds}s  "
          f"VRAM {row['peak_gb']} GiB  RAM {row['ram_peak_gb']} GiB"
          f"  commit {row['commit_peak_gb']} GiB", flush=True)
    if not ok:
        print(f"    {row['error']}", flush=True)
    return row


def gpu_name() -> str:
    smi = shutil.which("nvidia-smi")
    if not smi:
        return "unknown"
    try:
        out = subprocess.run(
            [smi, "--query-gpu=name,memory.total", "--format=csv,noheader"],
            capture_output=True, text=True, timeout=10).stdout.strip()
        return out.splitlines()[0].replace(",", ",") if out else "unknown"
    except Exception:
        return "unknown"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("apps", nargs="+")
    parser.add_argument("--variant", choices=("full", "lite", "both"), default="lite")
    parser.add_argument("--card", default="12", help="the card's GB, the key in the file")
    parser.add_argument("--duration", type=int, default=None,
                        help="shorter clips for a first pass")
    parser.add_argument("--steps", type=int, default=None)
    # An app whose test names an image or a clip needs the file itself. The test
    # assets are not in the repository, so the path is given here.
    parser.add_argument("--file", action="append", default=[], metavar="ID=PATH",
                        help="an upload for one of the app's inputs; repeatable")
    parser.add_argument("--timeout", type=int, default=3600)
    parser.add_argument("--out", default=str(OUT))
    parser.add_argument("--dir", default=str(ROOT / "out" / "somi-measure"))
    args = parser.parse_args(argv)

    report = {"version": 2, "gpu": gpu_name(),
              "how": ("tools/somi_measure.py on the workstation: the real card, Windows, "
                      "ComfyUI as the studio starts it. VRAM is nvidia-smi's per-process "
                      "figure; RAM is the system's physical in use and its commit charge, "
                      "which is what decides whether this machine pages."),
              "runs": [], "apps": {}}
    out_path = Path(args.out)
    if out_path.is_file():
        try:
            report = json.loads(out_path.read_text(encoding="utf-8"))
            report.setdefault("apps", {})
            report.setdefault("runs", [])
        except Exception:
            pass

    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    report["runs"].append(stamp)
    variants = ("full", "lite") if args.variant == "both" else (args.variant,)

    for app in args.apps:
        manifest = ROOT / "apps" / app / "app.json"
        if not manifest.is_file():
            print(f"{app}: no such app", file=sys.stderr)
            return 1
        test = json.loads(manifest.read_text(encoding="utf-8")).get("test") or {}
        files = dict(pair.split("=", 1) for pair in args.file)
        upload_ids = {i["id"] for i in json.loads(
            manifest.read_text(encoding="utf-8")).get("inputs", [])
            if i.get("type") in ("image", "video", "audio")}
        # Whatever the test names for an upload is a path the repository does not
        # ship, so --file replaces it and anything left over is dropped.
        sets = {k: str(v) for k, v in test.items() if k not in upload_ids}
        if args.duration is not None:
            sets["duration"] = str(args.duration)
        if args.steps is not None:
            sets["steps"] = str(args.steps)
        print(f"{app}: {', '.join(f'{k}={v}' for k, v in sets.items()) or 'defaults'}")
        for variant in variants:
            row = run_once(app, variant, sets, Path(args.dir) / app / variant,
                           args.timeout, files)
            row["files_in"] = {k: Path(v).name for k, v in files.items()}
            row["run"] = stamp
            report["apps"].setdefault(app, {}).setdefault(args.card, {})[variant] = row
            out_path.parent.mkdir(parents=True, exist_ok=True)
            with out_path.open("w", encoding="utf-8", newline="\n") as handle:
                handle.write(json.dumps(report, indent=1) + "\n")

    print(f"\nWrote {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
