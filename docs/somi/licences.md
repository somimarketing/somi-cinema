# Commercial use, app by app

Written by `tools/somi_licences.py` from the `license` field of every model in
every `app.json`. It reports what the model cards say. It is not legal advice.

Code in this repository is MIT, copyright 2026 Sammir Femat (neuregex). Model
weights are not in this repository and keep their own licences.

| Status | Apps | Meaning |
| --- | ---: | --- |
| OPEN | 19 | Every model is Apache-2.0 or MIT. Use for client work. |
| VERIFY | 98 | A community licence applies. Read it before a client deliverable. |
| RESTRICTED | 1 | A model carries use restrictions. |
| UNKNOWN | 1 | A model states no licence. Treat as unusable for clients. |
| BLOCKED | 1 | A model is non-commercial. Do not use for client work. |


## Blocked for client work

Do not use these to make anything a client pays for.

- **`camera-copy`** — `Cseti/LTX2.3-22B_IC-LoRA-Cameraman_v2`: research only, non-commercial.

## Licence unknown

No licence on the model card. Treat as blocked until that changes.

- **`reshoot`** — `lightx2v/Minimax-h3-Turbo`: no licence stated on the model card.

## Use restrictions

OpenRAIL forbids certain uses. Read the licence.

- **`talking`** — `elix3r/LTX-2.3-22b-AV-LoRA-talking-head`: OpenRAIL carries use restrictions. The model is optional in this app, so the app is usable without it.

## Community licences to read

Each of these is a licence somebody must read once. Most community licences
allow commercial use under a revenue threshold. None of them has been read yet.

| Licence | Apps | Covers |
| --- | ---: | --- |
| FLUX Kommunity License | 67 | `ai-influencer`, `ai-influencer-photo`, `billboard`, `breakdown`, `brick-toy`, `bullet-time-splash` and 61 more |
| LTX-2.x Community License | 32 | `asmr-host`, `asmr-product`, `asmr-whisper`, `behind-the-scenes`, `camera-copy`, `chameleon` and 26 more |
| MiniMax H3 Community License | 4 | `extend-video`, `h3-photo`, `h3-video`, `reshoot` |
| Krea 2 Community License | 2 | `style-reference`, `styles` |
| MiniMax-Music3 Community License | 1 | `music` |
| SAM License | 1 | `recast` |
| Stable Audio Community License | 1 | `sfx` |

## Open throughout

Every model Apache-2.0 or MIT. Safest for client deliverables.

**image** (10): `angles`, `depth-map`, `moss-image`, `relight`, `remove-bg`, `shots`, `upscale`, `whats-next`, `z-image`, `zooms`

**video** (6): `bullet-time-scene`, `camera-moves`, `effects`, `motion-transfer`, `upscale-video`, `video-remove-bg`

**utility** (3): `smoke`, `smoke-invert`, `smooth`
