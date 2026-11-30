"""Freefield's web UI on Modal: a private link that anyone with the passcode can use (the judges' "live link").

SOMI XL: the door is accounts on Supabase Auth instead of the passcode (server/somi-auth.ts, docs/somi/accounts.md).
The Modal secret "somi-xl-auth" replaces "freefield-demo"; the limits below still cap the whole studio, and each
account also gets XL_RUNS_PER_DAY runs a day. Upstream's passcode instructions below are kept as they were.

    python tools/setup_demo.py            # once: a passcode → Modal secret "freefield-demo" and .env
    modal deploy infra/modal_app.py       # the GPU backend, if it is not deployed yet
    modal deploy infra/web_app.py         # this: the web UI, CPU only, scales to zero
    python tools/setup_demo.py --link     # the link to share: https://<workspace>--freefield-demo.modal.run/?key=…

It is the same `npm run serve` as on your machine, with server/guard.ts switched on: every page and API call needs
the passcode (the link sets it as a cookie), runs are capped per UTC day (FREEFIELD_MAX_RUNS_PER_DAY, default 30)
and at the same time (FREEFIELD_MAX_ACTIVE, default 2), lab marks are read-only and uploads stop at 100 MB. The
limits are read from your environment when you deploy:

    FREEFIELD_MAX_RUNS_PER_DAY=15 modal deploy infra/web_app.py
    (PowerShell: $env:FREEFIELD_MAX_RUNS_PER_DAY = "15"; modal deploy infra/web_app.py)

It talks to the backend of the "freefield" app (function serve) with the gateway token of the "freefield" secret.
History and the run count live in the "freefield-web" volume, so they survive the container going to sleep.
"""
from __future__ import annotations

import os
import subprocess
import sys
import threading
import time
from pathlib import Path

import modal

ROOT = Path(__file__).resolve().parent.parent
if modal.is_local():   # the same guard as infra/modal_app.py: never deploy into another Modal workspace
    sys.path.insert(0, str(ROOT))
    from infra.modal_profile import enforce
    enforce(ROOT)
LIMITS = {
    "FREEFIELD_MAX_RUNS_PER_DAY": os.environ.get("FREEFIELD_MAX_RUNS_PER_DAY", "30"),
    "FREEFIELD_MAX_ACTIVE": os.environ.get("FREEFIELD_MAX_ACTIVE", "2"),
    # server.ts offers the lite versions on Modal only when this is "1", and only the volume knows whether the
    # -lite packs are in it. Without it reaching the container, a volume filled with lite packs runs every app
    # in its full version and every run fails on a file that was never downloaded. Empty keeps the full versions.
    "FREEFIELD_LITE": os.environ.get("FREEFIELD_LITE", ""),
    # SOMI XL accounts (server/somi-accounts.ts): runs a day for each account on the free plan, and the address the
    # sign-in links come back to. Behind the Vercel rewrite the request's own host is the .modal.run one, so it is set.
    "XL_RUNS_PER_DAY": os.environ.get("XL_RUNS_PER_DAY", "5"),
    "XL_SITE_URL": os.environ.get("XL_SITE_URL", "https://xl.somi.city"),
    # SOMI XL's public /herramientas pages (server/somi-tools.ts). Empty keeps its defaults: 3 runs per address and
    # 60 in all per UTC day, "Crea tu cuenta" pointing at the account door. FREEFIELD_FREE_TOOLS=0 turns them off.
    "FREEFIELD_FREE_TOOLS": os.environ.get("FREEFIELD_FREE_TOOLS", ""),
    "FREEFIELD_FREE_PER_IP": os.environ.get("FREEFIELD_FREE_PER_IP", ""),
    "FREEFIELD_FREE_PER_DAY": os.environ.get("FREEFIELD_FREE_PER_DAY", ""),
    "FREEFIELD_SIGNUP_URL": os.environ.get("FREEFIELD_SIGNUP_URL", ""),
}
BACKEND_URL = os.environ.get("FREEFIELD_BACKEND_URL", "")   # empty: look up the deployed "freefield" app

app = modal.App("freefield-web")
web_volume = modal.Volume.from_name("freefield-web", create_if_missing=True)
# SOMI XL: the GPU app's models volume, read here (never written) so the studio knows which apps the cloud can run
# without waking a GPU. server.ts hides the rest and runs lite where only the lite copies are in (FREEFIELD_MODELS_DIR).
models_volume = modal.Volume.from_name("freefield-models").read_only()
image = (
    modal.Image.from_registry("node:22.12.0-bookworm-slim", add_python="3.12")
    .add_local_file(ROOT / "package.json", "/freefield/package.json", copy=True)
    .add_local_file(ROOT / "package-lock.json", "/freefield/package-lock.json", copy=True)
    .run_commands("cd /freefield && npm ci --omit=dev --no-audit --no-fund")
    # code last, so editing it does not reinstall the packages
    .add_local_dir(ROOT / "server", "/freefield/server")
    .add_local_dir(ROOT / "web", "/freefield/web")
    .add_local_dir(ROOT / "apps", "/freefield/apps")
    .add_local_dir(ROOT / "schema", "/freefield/schema")
    .add_local_file(ROOT / "docs" / "vram-map.json", "/freefield/docs/vram-map.json")
    # which quantized copy stands in for which full file: without it server/variants.ts finds no lite version of any
    # app, so FREEFIELD_LITE=1 offers nothing and a volume of -lite packs looks empty (upstream left it out)
    .add_local_file(ROOT / "lite" / "variants.json", "/freefield/lite/variants.json")
)
if (ROOT / "lab" / "flags.json").exists():   # the lab's "mediocre" marks, shown read-only
    image = image.add_local_file(ROOT / "lab" / "flags.json", "/freefield/lab/flags.json")
# SOMI XL: the site templates' showcase (server/somi-plantillas.ts). Only what is served goes in, in the repo's
# layout: the catalogue, the covers (the home's showcase videos, portadas/*-video.mp4, with them) and each template's
# static preview. The sources stay out of the image. A preview that is not built yet is skipped rather than failing
# the deploy.
PLANTILLAS = ROOT / "plantillas"
if (PLANTILLAS / "catalogo.json").exists():
    image = image.add_local_file(PLANTILLAS / "catalogo.json", "/freefield/plantillas/catalogo.json")
if (PLANTILLAS / "portadas").is_dir():
    image = image.add_local_dir(PLANTILLAS / "portadas", "/freefield/plantillas/portadas")
for slug in ("arquitectura-studio", "despacho-legal", "altiva-corporativa", "paleta-mercado-arte", "odonta", "savia",
             "verda", "torre", "orilla", "salitre", "agente-ia", "nacar", "ladera", "grupo-vejar", "ruta-sonora"):
    if (PLANTILLAS / slug / "vista").is_dir():
        image = image.add_local_dir(PLANTILLAS / slug / "vista", f"/freefield/plantillas/{slug}/vista")


def keep_reloading_models(every: float = 300.0) -> None:
    """A pack downloaded after this container started shows up without a redeploy."""
    while True:
        time.sleep(every)
        try:
            models_volume.reload()
        except Exception as e:  # noqa: BLE001 - the old file list stays until the next try
            print(f"models volume reload failed: {e}")


def keep_committing(every: float = 20.0) -> None:
    """History files and the run count reach the volume even if the container stops without warning."""
    while True:
        time.sleep(every)
        try:
            web_volume.commit()
        except Exception as e:  # noqa: BLE001 - a missed commit is retried on the next turn
            print(f"volume commit failed: {e}")


@app.function(
    image=image,
    secrets=[modal.Secret.from_name("freefield"),        # FREEFIELD_TOKEN, the gateway's bearer token
             # SOMI XL: SUPABASE_URL and SUPABASE_ANON_KEY (and SUPABASE_JWT_SECRET on a legacy project), which put
             # accounts at the door in place of the passcode of "freefield-demo" (docs/somi/accounts.md)
             modal.Secret.from_name("somi-xl-auth"),
             modal.Secret.from_dict({**LIMITS, "BACKEND_URL": BACKEND_URL})],
    volumes={"/data": web_volume, "/models": models_volume},
    cpu=1.0,
    memory=2048,               # uploads of up to 100 MB are buffered in memory more than once (#8)
    max_containers=1,          # one history and one run count
    scaledown_window=900,
    timeout=24 * 3600,
)
@modal.concurrent(max_inputs=100)
@modal.web_server(3000, startup_timeout=120, label="freefield-demo")
def web():
    if not (os.environ.get("SUPABASE_URL") and os.environ.get("SUPABASE_ANON_KEY")):
        raise RuntimeError('the Modal secret "somi-xl-auth" needs SUPABASE_URL and SUPABASE_ANON_KEY: see docs/somi/accounts.md')
    backend = os.environ.get("BACKEND_URL") or modal.Function.from_name("freefield", "serve").get_web_url()
    env = {**os.environ, "COMFY_BASE_URL": backend, "FREEFIELD_OUT": "/data/out", "FREEFIELD_HOST": "0.0.0.0",
           "PORT": "3000", "FREEFIELD_MODELS_DIR": "/models"}
    subprocess.Popen(["node", "--experimental-strip-types", "--disable-warning=ExperimentalWarning", "server/server.ts"],
                     cwd="/freefield", env=env)
    threading.Thread(target=keep_committing, daemon=True).start()
    threading.Thread(target=keep_reloading_models, daemon=True).start()
