# Taking upstream changes

SOMI CINEMA is a fork of [Freefield](https://github.com/neuregex/freefield), which
is active: 120 apps, a lab that measures GPU runs, and new models arriving as they
are published. Losing that stream would cost more than the fork is worth, so the
fork is built to keep taking it.

## Remotes

```sh
git remote -v
# origin    https://github.com/somimarketing/somi-cinema       (fetch)
# origin    https://github.com/somimarketing/somi-cinema       (push)
# upstream  https://github.com/neuregex/freefield.git          (fetch)
# upstream  DISABLED_no_push_to_upstream                       (push)
```

`upstream` cannot be pushed to by accident. A contribution back goes through a
pull request on GitHub, never a push.

## Taking a release

```sh
git fetch upstream
git log --oneline HEAD..upstream/main          # what is new
git checkout -b somi/upstream-<date>
git merge upstream/main
npm install && npm run validate && npm test && npm run typecheck
python3 tools/somi_hardware.py                  # the verdicts follow the new VRAM map
python3 tools/somi_licences.py                  # new models bring new licences
```

Then read the diff of the files we own, run the studio, and look at it in a
browser before merging to `main`.

Merge, never rebase. A rebase of our work onto upstream rewrites commits that are
already pushed, and the history of why a Somi decision was made is the point of
keeping it.

## Why merges stay cheap

Conflicts come from editing the same lines as upstream. So we do not.

| Instead of | We do |
| --- | --- |
| Editing component CSS | Changing the custom properties at the top of `web/app.css` |
| Editing a shared module | Adding a module upstream does not have |
| Patching an app's behaviour | Adding our own `apps/<id>/` folder |
| Carrying a private bug fix | Sending a pull request upstream |

Files we expect to own and therefore to conflict on:

- `web/app.css`, the token block only.
- `web/index.html`, the title, the icon and the font links.
- `web/js/i18n.js`, the brand strings and the Spanish catalogue.
- `README.md`.

Everything else should merge untouched. When it does not, that is a signal we put
Somi work in the wrong place.

## Files that are ours alone

```
SOMI.md
docs/somi/
tools/somi_*.py
apps/somi-*/
web/js/somi-*.js
web/css/somi-*.css
```

Upstream will never write to these names, so they never conflict.

## What must survive every merge

- `LICENSE`, unchanged. MIT, copyright 2026 Sammir Femat (neuregex).
- The attribution in `README.md` and in `SOMI.md`.
- Every one of upstream's 120 apps, reachable in the studio.
- The pinned ComfyUI commit and the pinned custom nodes. Upstream moves them
  together with the workflows; moving one alone breaks the other.
