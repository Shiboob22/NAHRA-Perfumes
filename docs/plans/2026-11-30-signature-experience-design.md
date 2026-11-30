# NAHRA signature experience — design

Date: 2026-11-30 · Branch: `signature-experience`

## Goal

Lift the landing page to award level (Awwwards-style) by building on the brand's one idea, the river, rather than adding generic effects.

Decisions:
- **Stack:** GSAP + SVG + Lenis only. No WebGL, no new heavy dependencies. Most visitors are on phones in Egypt.
- **Moments:** intro, pinned scent stage, kinetic typography.
- **Out of scope:** custom cursor, WebGL, sound, page transitions, scent quiz.

## 1. Intro

About 1.6 s, once per session.

1. A brass line draws from the top edge to the center of a paper-colored screen.
2. The NAHRA lockup forms. EN rises letter by letter; AR نهرة fades in by word.
3. The screen splits along the line (two `clip-path` panels) to reveal the hero, which is already loaded underneath.
4. The hero entrance starts as the panels open. The global river continues from the intro line.

Rules:
- Never waits on the network. The hero image loads underneath, so LCP is unaffected.
- `sessionStorage` flag in try/catch. If storage throws, skip the intro.
- Any click, key or scroll calls `tl.progress(1)`.
- Reduced motion: no intro.
- Lenis stops during the intro and resumes after.
- `useIntro()` returns a promise; `useHeroIntro` waits on it. A skipped intro resolves immediately.

## 2. Pinned scent stage

**Desktop:** a full-viewport stage, mirrored in RTL.
- Left: the number in terra Fraunces, about 30vh tall.
- Center: the bottle in the arch mask.
- Right: name EN + AR, line, notes, price, Order link.
- Bottom: `01 — 04` progress ticks.

**Scroll:**
- About 100vh per bottle, `scrub: 0.8`.
- Snap uses custom `snapTo` values, because No. 04 gets 1.5× the scroll.
- Out: the arch closes upward and the text lines drop out through masks.
- In: the arch opens from the base, the number rolls like an odometer, and the lines rise in on a stagger.
- No. 04 switches to `--photo-dark` and hands straight into the House section.

**River:**
- The global path runs straight through the pin-spacer.
- A local SVG path inside the stage loops the current arch and redraws for each bottle.
- `River.jsx` rebuilds on ScrollTrigger `refresh`, so it measures after the pin-spacer exists.

**Phones (<820 px):** stacked stage, 70vh per bottle, no snap.

**Accessibility and fallback:**
- All four `<article>`s stay in the DOM.
- Focusing an Order link scrolls to its scene.
- Reduced motion or no JS: no pin. Today's `Scents.jsx` card row renders instead.

## 3. Kinetic typography

Uses SplitText (free since GSAP 3.13). Bump `gsap`; no new package.

| Target | EN | AR | Effect |
|---|---|---|---|
| Hero title | chars | words | rise from line masks; brass underline draws under *river* |
| Section titles | lines | lines | rise from masks on enter |
| Story quote | words | words | opacity 0.15 → 1, scrubbed by scroll (no movement) |

- Arabic is never split per letter, so letters stay joined.
- A `data-split="chars|lines|words"` attribute marks headlines; `lib/split.js` holds the EN/AR rule.
- Split after `document.fonts.ready`, so lines break with the real fonts.
- SplitText keeps an `aria-label` on the parent, so screen readers read one phrase.
- Splits are reverted inside the `gsap.context` cleanup, so a language switch re-splits cleanly.
- Reduced motion: no splitting.

## 4. Performance, testing, rollout

**Budgets (a failure blocks shipping):**
- Lighthouse mobile: LCP ≤ 2.5 s, CLS ≤ 0.05.
- Added JS ≤ 15 KB gzip.
- 60 fps through the pin on a mid-range Android.
- Animate only `transform`, `opacity` and `clip-path`. Remove the hero `blur(8px)`.

**Files:**
- New: `Intro.jsx`, `ScentStage.jsx`, `lib/split.js`.
- Edit: `motion.js`, `River.jsx`, `Scents.jsx` (becomes the fallback), `App.jsx`, `styles.css`, `package.json`.

**Tests (Playwright):**
- Matrix: 1440 / 820 / 390 × EN/AR × motion on/reduced, plus WebKit on iPhone.
- Screenshots at pin progress 0 / 25 / 50 / 75 / 100 %.
- The intro skips on a second load and never shows with reduced motion.
- All 4 Order links are present and focusable; tabbing to No. 03 scrolls to scene 3.
- No console errors and no horizontal overflow.
- Record Lighthouse numbers before and after in this doc.

**Rollout:**
- Three commits, each shippable on its own: intro → type → stage.
- The riskiest piece (stage, which changes River) goes last.
- Check each Vercel preview on a real phone before merging to `main`.

## Baseline (before)

Measured on `npm run build` + `vite preview` (localhost:4173), mobile emulation 390x844, 4x CPU, Fast 4G.

- JS bundle: `dist/assets/index-*.js` 320.08 kB raw, **109.84 kB gzip**.
- LCP: **2528 ms** (TTFB 169, load delay 44, load duration 303, render delay 2011).
- CLS: **0.00**.
- Lighthouse mobile categories: Accessibility 100, Best Practices 100, SEO 92 (robots.txt invalid in preview server), Agentic Browsing 67 (no llms.txt).
- Lighthouse performance score: not captured. The chrome-devtools `lighthouse_audit` tool excludes the Performance category, so LCP and CLS come from a performance trace instead.
