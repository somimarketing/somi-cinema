# xl.somi.city on Vercel

A Vercel project with no code. Its one rewrite forwards every request for
xl.somi.city to the SOMI XL studio running on Modal (`infra/web_app.py`), so
clients see Somi's own address and never the `.modal.run` one.

Why a rewrite and not Modal's own custom domains: those need Modal's Team plan
at 250 USD a month. The studio is already on Vercel Pro, so this costs nothing
extra. The full comparison is in `reports/SOMI FX hosting options and costs.md`
outside this repository, and summarised in `docs/somi/hosting.md`.

## Before it can deploy

1. Deploy the GPU backend and the studio on Modal (see `docs/somi/hosting.md`).
2. `vercel.json` already points at the deployed studio,
   `office-47528--freefield-demo.us-east.modal.run`. If the workspace or region
   ever changes, `modal deploy infra/web_app.py` prints the new address.
3. Create a Vercel project from this folder (framework: Other, no build
   command), and add the domain `xl.somi.city` to it in the project's Domains
   settings. Vercel writes the DNS record itself because somi.city's DNS is
   already on Vercel. The specific `xl` record takes priority over the
   `*.somi.city` wildcard, so portal.somi.city and everything else are untouched.

## Why it works without changing the studio

The studio checks the Host header against an allow-list, and a rewrite sends
Modal's own host name rather than xl.somi.city. That would normally be refused.
It is not here because `infra/web_app.py` starts the studio with
`FREEFIELD_HOST=0.0.0.0`, and `server/guard.ts` accepts any Host when the studio
listens on a non-loopback address. The passcode still guards every page.

## Test before telling a client

- **A 100 MB upload.** An external rewrite runs in Vercel's router, not in a
  Function, so the 4.5 MB Function body limit should not apply. Vercel does not
  document a body limit for rewrites, so this has to be tried.
- **The passcode cookie.** Log in at xl.somi.city, reload, and confirm the
  passcode page does not come back.
- **A 6-minute job.** The router gives up on a single request after 120 s. The
  studio polls for progress with short requests, so this should be fine; confirm
  one long video run end to end.
- **Caching.** Projects created after 6 April 2026 may cache rewrite responses
  when the upstream sends cache headers. If a page looks stale, see Vercel's
  rewrite caching docs.

## Optional hardening

The `.modal.run` address stays reachable directly, behind the same passcode. To
close it, the rewrite can add a secret header and the studio can refuse requests
without it. That needs a small change to `server/guard.ts` and is not done yet.
