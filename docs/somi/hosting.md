# Going live at xl.somi.city

The decision, the cost, and every step in order. Researched 28 Nov 2026; prices
from official pages that day. The full comparison of eleven options is in
`reports/SOMI FX hosting options and costs.md`, kept outside this repository.

## The decision

**The GPU runs on Modal, and xl.somi.city is a Vercel rewrite in front of it.**

- **Modal** bills the GPU by the second and switches it off when idle. The
  Starter plan is 0 USD a month and includes 30 USD of compute a month. Volumes
  are free up to 1 TiB, so the models cost nothing to store.
- **Vercel** forwards xl.somi.city to the studio's `.modal.run` address with one
  rewrite in [`infra/somi-vercel/vercel.json`](../../infra/somi-vercel/vercel.json).
  Somi is already on Vercel Pro, which this needs: Hobby is for non-commercial use
  only. somi.city's DNS, its wildcard and portal.somi.city are not touched.
- **The home PC stays off.** Local mode keeps working for Somi's own work; clients
  never touch it.

Ruled out, and why:

| Option | Why not |
| --- | --- |
| Modal custom domains | Team plan, 250 USD a month |
| Cloudflare partial DNS for xl.somi.city | Business plan, 200 to 250 USD a month |
| A rented GPU left on | 250 to 800 USD a month |
| A tunnel to the home PC | The PC must stay on, and one 3060 queues every client |
| A plain CNAME from Vercel to a Cloudflare tunnel | Does not work: Cloudflare only proxies hostnames in its own account |

If the Vercel rewrite fails the 100 MB upload test, the fallback is Caddy on a
4 to 6 USD DigitalOcean droplet with an A record for `xl`: no body or timeout
limits beyond the studio's own.

## What it costs

At about 10 clips a day on an L40S (0.000542 USD a second), with the models
already in the volume:

| How the clips arrive | Idle wait 600 s | Idle wait 60 s |
| --- | ---: | ---: |
| One batch a day | about 25 USD | about 17 USD |
| Spread through the day | about 122 USD | about 34 USD |

Those are GPU seconds only. The container's CPU and memory are billed too; at a
guessed 4 cores and 32 GiB they add about a quarter. Take 30 USD of Starter credit
off the total. **Batched, it is about free. Spread out with a 60 second idle
wait, about 5 to 12 USD.** The studio's own web page on Modal adds about 1 USD.

These assume a 60 second cold start, which is a guess: nobody has timed how long
the L40S takes to load these models from the volume. It is the first thing to
measure after deploying, and it decides the right idle wait.

### The one setting that matters

`FREEFIELD_SCALEDOWN` sets how long the GPU stays warm after a request.
Upstream's 600 seconds suits a session of back-to-back runs. With runs arriving
one at a time through the day, about 80 per cent of the bill is that idle window.
Deploy with 60 and raise it toward the measured cold-start time if clients tend to
send clips a few minutes apart.

`max_containers=1` stays as it is. It keeps one warm GPU serving every client in
turn instead of paying a cold start per parallel container.

## Steps

Marked **Owner** where only Somi can do it: an account, a card, a token, a
licence. Everything else can be run from this repository.

### 1. Modal account and CLI

1. **Owner:** create an account at modal.com. It asks for a card.
2. Install the CLI into the studio's environment:
   `C:\somi-studio\venv\Scripts\python.exe -m pip install modal`
3. **Owner:** `C:\somi-studio\venv\Scripts\modal.exe setup` signs in through the
   browser.
4. Put the profile name from `modal profile list` in `.env` as
   `FREEFIELD_MODAL_PROFILE`. The deploy scripts stop when another profile is
   active.

### 2. Secrets

1. Gateway token: `python tools/setup_token.py`. It writes a new token to the
   Modal secret `freefield` and to `.env` together. **This rotates the local
   studio's token too**; restart local mode afterwards so both sides read it.
2. **Owner:** Hugging Face token into Modal, typed in the owner's own terminal,
   never pasted into a chat:
   `modal secret create huggingface HF_TOKEN=hf_...`
   Use a fine-grained read-only token. The FLUX licence is already accepted on the
   `somifx` account.
3. Client accounts: the Modal secret `somi-xl-auth` with the Supabase project's
   URL and publishable key, after the Supabase setup in
   [`accounts.md`](accounts.md). This replaced the passcode secret
   `freefield-demo`, which `infra/web_app.py` no longer reads.

### 3. Models into the Modal volume

Each pack downloads inside Modal, not through this PC:

```
modal run infra/modal_app.py::download --pack image-flux3-lite
modal run infra/modal_app.py::download --pack upscale-lite
```

Choose packs by what clients will actually be offered. On a 48 GB L40S the full
packs fit too; lite packs are smaller and cheaper to load on every cold start.

The `somi-h3-*` apps in `apps/` are built for this workstation's mixed files and
do not belong on Modal. On Modal, use upstream's `h3-video`, `h3-photo` and
`extend-video` with the `video-h3` or `video-h3-lite` pack.

### 4. Deploy

```
$env:FREEFIELD_SCALEDOWN = "60"; modal deploy infra/modal_app.py
$env:FREEFIELD_MAX_RUNS_PER_DAY = "15"; $env:FREEFIELD_LITE = "1"; modal deploy infra/web_app.py
```

`FREEFIELD_LITE=1` is required while the volume holds only lite packs: without it
the studio runs every app in its full version, and each run fails on a file that
was never downloaded.

The first is the GPU backend. The second is the studio's web page, CPU only, with
client accounts at the door, `XL_RUNS_PER_DAY` runs per account, a daily cap for
the whole studio and a cap of 2 runs at once (`FREEFIELD_MAX_ACTIVE`).
It prints the `https://<workspace>--freefield-demo.modal.run` address.

### 5. xl.somi.city

**Done 28 Nov 2026.** Vercel project `somi-xl`, domain attached, no DNS change.
Details and the upload test in [`infra/somi-vercel/README.md`](../../infra/somi-vercel/README.md).

1. Put the workspace name into `infra/somi-vercel/vercel.json` in place of
   `WORKSPACE`.
2. **Owner, or with approval through the Vercel connector:** create a Vercel
   project from `infra/somi-vercel/`, framework Other, no build command, and add
   the domain `xl.somi.city`. Because somi.city's DNS is on Vercel, Vercel writes
   the record itself, and the specific `xl` record wins over the wildcard.

### 6. Test before a client sees it

- A 100 MB upload through xl.somi.city.
- Sign in with Google and with an email link (opened on a phone), reload, and
  stay signed in.
- One full video run, start to finish.
- How long the first run after an idle period takes. That is the cold start; set
  `FREEFIELD_SCALEDOWN` from it.
- The Modal usage page after a day, against the estimate above.

## Before charging anyone

Of the 120 apps, 19 use only Apache-2.0 or MIT models and are safe for paid work.
98 use community licences somebody has to read once. `camera-copy` is
non-commercial and `reshoot` states no licence: neither goes in front of a paying
client. See [`licences.md`](licences.md).
