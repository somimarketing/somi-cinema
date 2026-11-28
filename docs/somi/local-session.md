# Working on the workstation

> **Settled on 28 Nov 2026.** Path B was taken: a local Claude Code session on the
> workstation read the machine, fixed six bugs in the inventory script and wrote
> [`workstation.md`](workstation.md). What it found is there; this document is kept
> for the handover method, which worked, and because the cloud session's two
> blockers are unchanged.
>
> One correction carried into [`../../SOMI.md`](../../SOMI.md): the paths below put
> the studio on `D:`. **`D:` is a 5400 rpm SATA HDD and the studio belongs on `C:`,
> the NVMe SSD.** `G:` is Google Drive, not a disk. Read `workstation.md` before
> using any path in the Phase 2 list at the end of this file.

This cloud session cannot reach the Windows machine. Two ways round it. The plan
survives either one, because the plan lives in this repository and not in a
conversation.

## Why the cloud session cannot see the folders

All three folders are in the Remote Control list on `somiOS`, and all three come
back as **not offered to cloud sessions**. The computer does not say why. A cloud
session cannot request a folder in that state, so nothing can be read from it.

The two likely causes, and which one fits each folder:

| Folder | Likely cause |
| --- | --- |
| `C:\Users\offic\AppData\Local\Comfy-Desktop\...\ComfyUI` | `AppData` is a hidden directory directly under the home directory. Remote Control does not serve those to cloud sessions. This one probably cannot be fixed by updating anything. |
| `C:\Users\offic\OneDrive\Desktop\somi` | Not hidden, so more likely the Claude app on Windows needs a version that serves folders from that location. |
| `dev` | Same as above. |

Neither cause is confirmed: the computer withheld the reason, so updating the
Claude app may not make any of them reachable from a cloud session.

A second, independent blocker: this cloud container cannot reach
`huggingface.co`. The proxy refuses it. So even with a folder attached, this
session could not download a model. Model downloads have to happen on the
workstation.

## Path A: one read-only script, keep working here

Fastest. No install. It produces the whole environment audit in one file.

```powershell
powershell -ExecutionPolicy Bypass -File tools\somi_inventory.ps1
```

Get the script by cloning this repository, or copy
[`tools/somi_inventory.ps1`](../../tools/somi_inventory.ps1) out of it. Read it
first: every command in it is a query. It installs nothing, downloads nothing,
deletes nothing, changes no setting and starts no service. It writes exactly one
file, `somi-inventory.json`, beside itself.

It collects what the audit needs:

- GPU, driver, CUDA version, compute capability, VRAM.
- RAM, CPU, Windows build.
- Every drive with free space, which physical disks are SSD and which are HDD,
  and the current pagefile size and peak.
- The ComfyUI commit, its version file, `extra_model_paths.yaml` and
  `comfy.settings.json`.
- Every model file with its size and path, across every model root the config
  names.
- Every custom node with its origin and commit.
- Every workflow with the node classes and model files it references. **This is
  what settles how the MiniMax H3 clip was made.**
- The Python interpreter, the Torch build, its CUDA version, and the installed
  packages.
- Whether ComfyUI is listening on `127.0.0.1:8188`, and what `/system_stats`
  reports.
- A listing of the Somi folder: relative paths, extensions and sizes. **No file
  contents**, so no brand asset and no document leaves the machine.

Send `somi-inventory.json` back. Phase 2 and Phase 3 then continue in the cloud
session, with install commands handed over as paste-ready blocks.

## Path B: a local Claude Code session

Full autonomy on the machine: it installs, runs, measures and pushes by itself.

```powershell
winget install --id OpenJS.NodeJS.LTS
```

```powershell
npm install -g @anthropic-ai/claude-code
```

```powershell
git clone https://github.com/somimarketing/somi-cinema C:\somi\somi-cinema
```

```powershell
cd C:\somi\somi-cinema; git checkout claude/phase-1-foundation; claude
```

Then paste this as the first message:

> Read `SOMI.md` and everything in `docs/somi/`. That is the decision record and
> the audit for this project; follow it. You are on the Windows workstation it
> describes. Do Phase 0 and Phase 2: run `tools\somi_inventory.ps1`, report what
> you find, then install local mode. Do not modify my existing ComfyUI at
> `C:\Users\offic\AppData\Local\Comfy-Desktop\ComfyUI-Installs\ComfyUI`, do not
> download a model, and do not install a dependency without asking me first.

Nothing is lost in the handover. `SOMI.md` carries every decision and why, and
`docs/somi/` carries the audit, the hardware tiers, the licence register and the
upstream policy. A local session reads them and continues from Phase 2.

## What the two paths cannot share

A local session can install and measure. This cloud session can read upstream,
write documents and push to GitHub. Both push to the same branch, so run one at a
time and pull before starting the other.

## What Phase 2 will do on the machine

For reference, so it can be read before it runs. Nothing here is run without
approval.

1. A Python virtual environment with the PyTorch CUDA build for an RTX 3060, kept
   apart from the Comfy-Desktop environment.
2. `python tools/local_backend.py setup C:\somi-studio\comfy --models C:\somi-studio\models`
   (the handover said `D:`; see the correction at the top of this file).
   This clones **its own** ComfyUI at upstream's pinned commit `e3bee7f` with the
   two pinned custom nodes. The existing install, its nodes, its environment and
   its workflows are not touched.
3. Hardlinks from the existing model collection for every file that matches by
   name and size, so nothing is downloaded twice and nothing is written into the
   curated collection.
4. `python tools/local_backend.py download ... image-flux3 --dry-run` first, to
   print exactly what is missing and how big it is, before anything downloads.
5. A gateway token, `npm ci`, and the studio on `127.0.0.1:3000` only.
6. ~~The pagefile sized for the heaviest app in use.~~ **Not needed.** It is
   already 56 GB, system-managed, on the SSD. With 32 GB of RAM that commits
   88 GB against a worst measured case of 49.2 GB. No Windows setting change, and
   no approval to ask for.
