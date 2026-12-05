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
listens on a non-loopback address. Client accounts (`docs/somi/accounts.md`)
still guard every page. The sign-in links come back to `XL_SITE_URL`, which is
xl.somi.city, because the Host the studio sees is Modal's.

## Live

Deployed 28 Nov 2026 as the Vercel project `somi-xl` in the Somi City team, with
`xl.somi.city` attached. No DNS record was added or changed: somi.city's `*` record
is a Vercel-managed alias that already sends every subdomain to Vercel, which then
routes by name to whichever project claims it. portal.somi.city is untouched.

Vercel Authentication covers the project's own `.vercel.app` addresses but not
custom domains, so xl.somi.city is public and the studio's passcode is its lock.

To change the target, edit `vercel.json` and redeploy the project.

## Tested

- **The address.** `https://xl.somi.city/` answers through Vercel (`Server:
  Vercel`) with the studio's passcode page, HTTP 401, in Spanish, with no
  Freefield or SOMI FX on it.
- **Large uploads are not blocked by Vercel.** A 99 MB multipart upload streamed
  through the rewrite for 9 minutes and 84 MB without Vercel refusing it: no 413,
  and no cut at the router's 120 s mark, which applies to waiting for a response,
  not to sending one. The test was run without the passcode, so the studio would
  have answered "locked" at the end. It did not finish because this workstation
  uploads at about 155 KB/s (1.2 Mbit/s); that is the bottleneck, not Vercel. A
  client on a faster line will be limited by their own upload speed the same way.

## Still to test

- **A 100 MB upload with the passcode, from a fast connection**, end to end.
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
