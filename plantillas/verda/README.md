# Verda: predictive pharmacy landing page

A standalone, self-contained landing page. No build step, no package manager, no runtime
dependencies. Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8777
```

> Fonts are bundled locally, so the page works fully offline. Opening `index.html` directly
> via `file://` works too, though a local server is closer to production.

---

## What is hand-written here

Every motion effect below was written from scratch in `assets/js/motion.js` and
`assets/css/style.css`: plain DOM, CSS transitions, `IntersectionObserver`,
`requestAnimationFrame` and Canvas 2D.

**There is no React, no GSAP, no ScrollTrigger, no animation library, and no component
library of any kind in this deliverable.**

| Effect | Implementation |
|---|---|
| Blur-to-sharp word reveal | Recursive text-node splitter wraps each word in a `.word` span, preserving nested `<em>`; staggered `filter: blur()` + `translateY` transitions |
| Frosted card entrances | `IntersectionObserver` group reveal, blur + lift, staggered bottom-to-top |
| Count-up numbers | `requestAnimationFrame` loop with an `easeOutExpo` curve, decimal/prefix/suffix aware |
| Bar chart growth | `scaleY` from a bottom transform-origin, per-bar stagger |
| Line-chart draw | `getTotalLength()` to `stroke-dasharray` / `stroke-dashoffset` transition |
| Oracle particle sphere | Canvas 2D: Fibonacci-distributed points, hand-rolled Y/X rotation matrices, perspective divide, painter-sorted depth, twinkle, parallax, two projected orbit rings |
| Parallax backgrounds | Scroll-linked `translate3d`, rAF-throttled |
| Canyon "parting" walls | Two masked halves driven outward by a smoothstep of section scroll progress |
| Pill nav slider | Measured `offsetLeft` / `offsetWidth`, synced to the section in view |
| Magnetic buttons | Pointer-offset lerp loop toward a target translation |

Progressive enhancement: with JavaScript disabled the page still renders fully; only the
entrance animations are skipped. `prefers-reduced-motion: reduce` resolves every element to
its final state and halts the sphere rotation.

---

## Provenance: what was measured vs. authored

The page was rebuilt from a screen recording. Being precise about which numbers are evidence
and which are judgement:

**Measured** (recovered from the recording's motion-energy curve, reliable):

- Entrance easing: `cubic-bezier(0.34, 1.56, 0.64, 1)`, a spring with overshoot
- Section transition easing: `cubic-bezier(0.16, 1.00, 0.30, 1)`
- Segment structure: 6 beats (hold, move, hold, move, hold, fade-out)
- Hero settle 2.73s · about-section scrub 9.47s · hard cut at 19.2s
- Stagger *direction*: bottom-to-top

**Reconstructed from frames** (my read of the design, not measurement):

- Layout, section order, component composition
- Palette hexes and the type pairing
- Which element plays which kind of animation

**Deliberately overridden:**

- The tool reported a **~878 ms stagger at 0.54 confidence**. That figure measures how fast
  the person recording scrolled, not an authored stagger (a known conflation). Using it would
  have made the page feel broken. Intra-group stagger is authored at **110 ms**, words at
  **48 ms**. The *direction* (bottom-to-top) is measured and is honoured.

**Generated:** the three photographic plates (`assets/img/*.webp`), produced from prompts
matched to the design's colour grade, then downsampled and re-encoded for the web
(21 MB PNG → 824 KB JPEG; now WebP, 1600 px wide, about 450 KB in all).

**Identified:** Instrument Sans + Instrument Serif Italic, bundled locally in `assets/fonts/`.

**Fonts license:** Instrument Sans and Instrument Serif are under the SIL Open Font License 1.1
(https://openfontlicense.org). The woff2 files in `assets/fonts/` may be used, bundled and
redistributed with this site; they may not be sold on their own.

---

## Rights

The structure and motion design are derived from a third-party concept landing page observed
in the source recording. This rebuild carries **none** of that original's brand, name, copy,
imagery, or product. It is a different business, different content, different assets.

Treat the *layout and motion vocabulary* as the borrowed element. If this goes public, that is
normally fine (layout conventions are not protected the way brand and content are), but the
decision is yours, and nothing here should be presented as the original product.

The page is also explicitly a demonstration: Verda is fictional, no prescriptions are
dispensed, and the footer says so.

---

## Structure

```
index.html
assets/
  css/style.css        design tokens, layout, motion states
  js/motion.js         the effect engine (no dependencies)
  fonts/               Instrument Sans + Serif, woff2, OFL
  img/                 hero.webp, canyon.webp, forest.webp
```

Sections: hero · about · care (3 feature cards) · oracle · pricing · footer.
The recording covered the first four; pricing and the footer were extended in the same
design language so the navigation resolves.

Responsive at 1040 / 860 / 680 px. Tested at 1440×900 and 375×812.

## Links and sample data (4 Dec 2026)

- Every link does something: the plan buttons and "Contact" open an email to `hello@verda.example` (a sample address; the plan buttons carry the plan's name as the subject), "Privacy" and "Terms" lead to the demonstration notice in the footer (`#legal`). Careers, Licensing and Accessibility were placeholders and are gone.
- Prices read "USD/month" and the delivery minimum "$35 USD", so Mexican visitors do not read them as pesos.
- "Recommended" replaces "Most popular" (a popularity claim needs data). The adherence card's total is 85%, consistent with its three components.
- `--bone-faint` was raised from 34% to 52% opacity, so the small captions, the footer and the disclaimer read at 5:1 or more. The hero eyebrow (50% to 68%) and the small text on the light floating card (55-66% to 74-76%) were raised the same way.
