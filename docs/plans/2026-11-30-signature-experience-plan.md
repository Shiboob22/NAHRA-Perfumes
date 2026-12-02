# NAHRA Signature Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an intro, kinetic headlines and a pinned scent stage to the NAHRA landing page, built on the existing river line.

**Architecture:** Each signature moment is its own component or hook on the existing GSAP + ScrollTrigger + Lenis setup in `src/lib/motion.js`. Rules that can be decided without a browser (when the intro plays, how EN/AR split, where the scent snaps land) live in small import-free files under `src/lib/` and are unit-tested with `node --test`. Browser behavior is tested with Playwright against `vite preview`.

**Tech Stack:** React 18, Vite 5, GSAP 3.15 (ScrollTrigger, SplitText), Lenis, Playwright Test (dev only).

**Spec:** `docs/plans/2026-11-30-signature-experience-design.md`

## Global Constraints

- No WebGL and no new runtime dependencies. `@playwright/test` is a devDependency only.
- `package.json` `gsap` range becomes `^3.13.0`. 3.13 is the first release with free SplitText; the lockfile already resolves 3.15.1.
- Animate only `transform`, `opacity` and `clip-path`. No `filter: blur` anywhere (remove the hero `blur(8px)`).
- Added JS ≤ 15 KB gzip, measured against the Task 0 baseline.
- Lighthouse mobile: LCP ≤ 2.5 s, CLS ≤ 0.05.
- Reduced motion (`prefersReduced()`): no intro, no splitting, no pin. Today's layout renders instead.
- Arabic is never split into letters.
- Every layout mirrors in RTL (`dir`, the `ar` flag).
- Phones: `narrow` from `useBreakpoints` (`innerWidth < 820`).
- Storage access is always wrapped in try/catch.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Language switch mid-page** (EN→AR while scrolled into the stage). Expected: splits revert and re-split, the pin rebuilds, and the active scene stays the same. Test: Task 3, `stage survives language switch`.
2. **Resize across 820 px with the stage on screen.** Expected: the page swaps between the desktop stage and the phone stage (or fallback) without a stuck pin-spacer or a blank gap. Test: Task 4, `resize across breakpoint leaves no orphan spacer`.
3. **Refresh loop.** River `rebuild` calls `ScrollTrigger.refresh`, and the new refresh listener calls `build`. Expected: the page settles, with fewer than 5 refreshes in 2 s of idle after load. Test: Task 3, `river does not loop refresh`.
4. **Anchor nav into or past the pin** (header "Story" link while above the stage). Expected: lands on `#story`, not inside the stage. Test: Task 3, `nav link jumps over the pin`.
5. **Second visit within a tab, but a different language.** Expected: no intro, and the hero still splits in the new language. Test: Task 2, `no intro on reload, AR hero split by words`.

---

### Task 0: Test harness and baseline

**Files:**
- Modify: `package.json` (scripts, devDependency)
- Create: `playwright.config.js`
- Create: `tests/e2e/smoke.spec.js`
- Modify: `docs/plans/2026-11-30-signature-experience-design.md` (append a "Baseline" section)

**Interfaces:**
- Produces: `npm run test:unit` (`node --test src/lib/`), `npm run test:e2e` (`playwright test`).
- Produces: Playwright projects `desktop` (1440×900), `tablet` (820×1180), `phone` (390×844, Chromium) and `iphone` (`devices['iPhone 13']`, WebKit). `webServer` runs `npm run build && npm run preview -- --port 4173`, with `baseURL` `http://localhost:4173`.

- [ ] **Step 1:** Run `npm i -D @playwright/test` and `npx playwright install chromium webkit`. Add the two scripts.
- [ ] **Step 2: Write smoke test** `tests/e2e/smoke.spec.js` → `loads with no console errors and no horizontal overflow`. Collect `page.on('console')` errors and assert the array is empty. Assert `scrollWidth <= innerWidth` on `document.documentElement`. Assert `#hero-title` is visible.
- [ ] **Step 3:** Run `npm run test:e2e`. Expected: 4 passed (one per project).
- [ ] **Step 4: Record the baseline.** From `npm run build`, note the gzip size of `dist/assets/index-*.js`. Run Lighthouse mobile on `http://localhost:4173` (the chrome-devtools `lighthouse_audit` tool) and note LCP, CLS and the performance score. Append the numbers to the design doc under `## Baseline (before)`.
- [ ] **Step 5: Commit** `test: add Playwright harness and record baseline`.

---

### Task 1: Intro

**Files:**
- Create: `src/lib/intro.js`, `src/lib/intro.test.js`
- Create: `src/components/Intro.jsx`
- Modify: `src/lib/motion.js` (expose Lenis, `useIntro`, hero waits on the intro)
- Modify: `src/App.jsx`, `src/styles.css`
- Test: `tests/e2e/intro.spec.js`

**Interfaces:**
- Produces: `shouldPlayIntro({ reduced: boolean, storage: Storage | null }) => boolean` in `src/lib/intro.js`. Returns false if `reduced`. Returns false if reading or writing `storage` throws, or if `storage` is null. Returns false if key `nahra-intro` is already `'1'`. Otherwise it sets `nahra-intro` to `'1'` and returns true.
- Produces: `getLenis() => Lenis | null` exported from `motion.js`. `useSmoothScroll` stores its instance in a module-level variable and clears it on cleanup.
- Produces: `useIntro(overlayRef) => Promise<void>` in `motion.js`, plus a module-level `introDone` promise that `useHeroIntro` awaits before building its timeline. When the intro doesn't play, `introDone` is resolved immediately.
- Produces: the overlay root carries `data-intro-overlay` and is removed from the DOM when the intro ends.

- [ ] **Step 1: Write unit tests** in `src/lib/intro.test.js` (`node:test` + `node:assert`, with a fake storage object):
  - `reduced → false`
  - `null storage → false`
  - `getItem throws → false`
  - `setItem throws → false`
  - `flag set → false`
  - `first visit → true and flag written`: after the call, `storage.getItem('nahra-intro') === '1'`
- [ ] **Step 2:** Run `npm run test:unit`. Expected: FAIL, cannot find `intro.js`.
- [ ] **Step 3:** Implement `shouldPlayIntro` in `src/lib/intro.js`, with no imports.
- [ ] **Step 4:** Run `npm run test:unit`. Expected: 6 passed.
- [ ] **Step 5: Write e2e tests** in `tests/e2e/intro.spec.js`:
  - `plays once then removes itself`: `[data-intro-overlay]` is attached at load and detached within 2500 ms.
  - `no intro on reload`: after the first run, `page.reload()` → the overlay count is 0 at `domcontentloaded`.
  - `skip on click`: click at (10, 10) 300 ms after load → detached within 400 ms.
  - `reduced motion never shows it`: `page.emulateMedia({ reducedMotion: 'reduce' })` before `goto` → count 0.
  - `hero image loads under the intro`: within 1000 ms, `performance.getEntriesByType('resource')` includes a URL containing `hero-collection`.
- [ ] **Step 6:** Run `npx playwright test intro --project=desktop`. Expected: FAIL (no overlay).
- [ ] **Step 7: Implement `Intro.jsx`.** A fixed, full-viewport overlay (`z-index: 100`, background `var(--paper)`) made of two halves split at x = 50% (`clip-path: inset(0 50% 0 0)` and `inset(0 0 0 50%)`). Contents:
  - A vertical brass line from the top edge to the center: an SVG path, `stroke="#9A6B2F"`, `pathLength="1"`, dash-drawn.
  - The lockup at center: `NAHRA` set in Fraunces, letters wrapped in spans by `useIntro`, plus `نهرة` in Reem Kufi as one span.

  Timeline in `useIntro`, total ≈ 1.6 s:
  - line draw 0.6 s
  - EN letters `yPercent: 100 → 0`, stagger 0.04, starting at 0.45
  - AR word opacity 0 → 1, starting at 0.7
  - halves slide `xPercent: ∓100`, 0.55 s, `power4.inOut`, starting at 1.05
  - resolve `introDone` when the halves start sliding, so the hero entrance overlaps them

  Behavior:
  - `getLenis()?.stop()` at start, and `start()` at the end.
  - `pointerdown`, `keydown` and `wheel` listeners call `tl.progress(1)`.
  - `App.jsx` renders `<Intro />` only when `useState(() => shouldPlayIntro({ reduced: prefersReduced(), storage: safeSession() }))` is true. `safeSession` returns `window.sessionStorage`, or null if accessing it throws.
- [ ] **Step 8: Edit `useHeroIntro`.** Await `introDone`. Delete `filter: 'blur(8px)'` and `clearProps: 'filter'`. Keep the image wipe and the `[data-reveal]` rise.
- [ ] **Step 9:** Run `npm run test:unit && npx playwright test intro smoke`. Expected: all pass in all 4 projects.
- [ ] **Step 10: Commit** `feat: add one-time river intro`.

---

### Task 2: Kinetic typography

**Files:**
- Create: `src/lib/split.js`, `src/lib/split.test.js`
- Modify: `package.json` (`"gsap": "^3.13.0"`)
- Modify: `src/lib/motion.js`, `src/components/Hero.jsx`, `src/components/Scents.jsx`, `src/components/Story.jsx`, `src/components/Craft.jsx`, `src/components/Faq.jsx`, `src/styles.css`
- Test: `tests/e2e/type.spec.js`

**Interfaces:**
- Produces: `splitMode(lang: 'en'|'ar', kind: 'chars'|'words'|'lines') => 'chars'|'words'|'lines'` in `src/lib/split.js`. Returns `'words'` when `lang === 'ar' && kind === 'chars'`, and `kind` otherwise. No imports.
- Produces: the markup contract `data-split="chars|words|lines"` on headline elements, plus `data-scrub` for the scroll-lit quote. Split pieces use classes `sp-line`, `sp-word`, `sp-char` (SplitText `linesClass`, `wordsClass`, `charsClass`).
- Consumes: `introDone` from Task 1.

- [ ] **Step 1: Write unit tests** in `src/lib/split.test.js`:
  - `en chars → chars`
  - `ar chars → words`
  - `ar lines → lines`
  - `ar words → words`
  - `en lines → lines`
- [ ] **Step 2:** Run `npm run test:unit`. Expected: FAIL.
- [ ] **Step 3:** Implement `splitMode`.
- [ ] **Step 4:** Run `npm run test:unit`. Expected: 11 passed.
- [ ] **Step 5: Write e2e tests** in `tests/e2e/type.spec.js` (each test uses a context whose sessionStorage already has `nahra-intro=1`, via `addInitScript`):
  - `EN hero split by chars`: `#hero-title .sp-char` count is 17 (the letters of "Named for" and "the river." plus the period; SplitText doesn't wrap spaces).
  - `no intro on reload, AR hero split by words`: set `localStorage nahra-lang=ar` → `#hero-title .sp-char` count 0, `.sp-word` count ≥ 4.
  - `heading keeps its accessible name`: `getByRole('heading', { level: 1 })` has accessible name `Named for the river.`
  - `language switch re-splits`: click the `عربي` button → wait 400 ms → no `#hero-title .sp-char`, and the text of `#hero-title` contains `النهر`.
  - `quote lights by scroll`: scroll so the blockquote's top sits at 80% of the viewport → the last `.sp-word` has computed opacity < 0.5. Scroll it to 20% → the last word's opacity is > 0.9.
  - `reduced motion leaves text plain`: `reducedMotion: 'reduce'` → `.sp-line, .sp-word, .sp-char` count 0.
- [ ] **Step 6:** Run `npx playwright test type --project=desktop`. Expected: FAIL.
- [ ] **Step 7: Mark headlines.**
  - Hero `Title`: each line span gets `data-split="chars"` in place of `data-reveal`.
  - These get `data-split="lines"` in place of `data-reveal`: `#scents-title`, the Story beat `h3`s, the Craft title, the Faq title.
  - Story blockquote: `data-split="words" data-scrub`, with `data-reveal` removed.
  - In `styles.css`: `.sp-line { overflow: clip; padding-block: 0.08em; margin-block: -0.08em; }`. This keeps descenders and Arabic marks inside the mask.
- [ ] **Step 8: Split in `motion.js`.** Add `splitAll(root, lang) => SplitText[]`, which runs after `document.fonts.ready`, inside the existing `gsap.context`. Contexts revert their SplitText instances automatically on cleanup.
  - For each `[data-split]`, call `SplitText.create(el, { type: mode === 'chars' ? 'words,chars' : mode === 'lines' ? 'lines' : 'words', mask: 'lines', linesClass: 'sp-line', wordsClass: 'sp-word', charsClass: 'sp-char', aria: 'auto', autoSplit: true, onSplit })`, with `mode = splitMode(lang, el.dataset.split)`.
  - `onSplit` returns the tween, so `autoSplit` re-runs it after re-wrapping.
  - **Hero (in `useHeroIntro`):** pieces `yPercent: 110 → 0`, `duration: 1.1`, `stagger: 0.035` (chars) / `0.08` (words), `ease: 'expo.out'`, after `introDone`.
  - **Titles (in `useScrollMotion`):** lines `yPercent: 110 → 0`, `stagger: 0.1`. ScrollTrigger `start: 'top 88%'`, `once: true`.
  - **Quote:** words `opacity: 0.15 → 1`, `stagger: 0.1`, `ease: 'none'`. ScrollTrigger `start: 'top 80%'`, `end: 'top 20%'`, `scrub: true`.
  - `useHeroIntro` and `useScrollMotion` take `lang` as a dependency. `App.jsx` passes it in.
- [ ] **Step 9: Brass underline under "river".**
  - After the hero split, add class `u-river` to the last `.sp-word` of the second line.
  - CSS: `.u-river { position: relative }`, and `.u-river::after` is a 1 px `var(--brass)` bar at `bottom: 0.05em`. It starts at `transform: scaleX(0)`, with `transform-origin` `left` in LTR and `right` under `[dir='rtl']`, and `transition: transform 900ms var(--ease)`.
  - A `.u-river.is-drawn::after` rule sets `scaleX(1)`.
  - Add `is-drawn` with `tl.call` 0.4 s after the hero pieces start.
  - Test (add to `type.spec.js`): `river underline draws`. After 2500 ms, the computed `transform` of `.u-river::after` (via `getComputedStyle(el, '::after')`) is `matrix(1, 0, 0, 1, 0, 0)`.
- [ ] **Step 10:** Run `npm run test:unit && npx playwright test`. Expected: everything passes in all projects.
- [ ] **Step 11: Commit** `feat: add kinetic headlines with EN/AR split rules`.

---

### Task 3: Pinned scent stage (desktop) and river stage mode

**Files:**
- Create: `src/lib/stage.js`, `src/lib/stage.test.js`
- Create: `src/components/ScentStage.jsx`
- Modify: `src/components/Scents.jsx` (export `ScentsHead`; the default export stays the fallback card row)
- Modify: `src/components/River.jsx`, `src/App.jsx`, `src/styles.css`
- Test: `tests/e2e/stage.spec.js`

**Interfaces:**
- Produces: `WEIGHTS = [1, 1, 1, 1.5]` in `src/lib/stage.js`.
- Produces: `snapPoints(weights: number[]) => number[]`, the cumulative scene starts over the total, plus a final 1. For `WEIGHTS` it returns `[0, 0.2222, 0.4444, 0.6667, 1]` (4 dp).
- Produces: `sceneAt(progress: number, weights: number[]) => number`. Returns the index of the scene whose start is ≤ progress, clamped to `[0, weights.length - 1]`.
- Produces: `export function ScentsHead({ t })` in `Scents.jsx`: the kicker, `#scents-title` and intro block, unchanged.
- Produces: the stage markup contract.
  - `<div data-river="stage" class="stage" data-active="0..3">` is the pinned element.
  - It holds four `<article data-scene="0..3">` scenes, each with an Order link and an `.stage__arch` SVG, plus one `.stage__ticks` element.
  - River reads `[data-river="stage"]` and its `.pin-spacer` parent.
- Consumes: `getLenis()` from Task 1, `data-split` from Task 2.

- [ ] **Step 1: Write unit tests** in `src/lib/stage.test.js`:
  - `snapPoints(WEIGHTS)` rounded to 4 dp deep-equals `[0, 0.2222, 0.4444, 0.6667, 1]`
  - `snapPoints([1,1])` → `[0, 0.5, 1]`
  - `sceneAt(0, WEIGHTS) === 0`, `sceneAt(0.23, WEIGHTS) === 1`, `sceneAt(0.7, WEIGHTS) === 3`, `sceneAt(1, WEIGHTS) === 3`, `sceneAt(-0.1, WEIGHTS) === 0`
- [ ] **Step 2:** Run `npm run test:unit`. Expected: FAIL.
- [ ] **Step 3:** Implement `snapPoints` and `sceneAt`, with no imports.
- [ ] **Step 4:** Run `npm run test:unit`. Expected: 18 passed.
- [ ] **Step 5: Write e2e tests** in `tests/e2e/stage.spec.js` (desktop project only; intro flag preset):
  - `pins and shows scene 01 first`: scroll `#scents` to the top → `.stage` has `data-active="0"` and `.pin-spacer` exists.
  - `snaps to scene 02`: scroll to 30% of the pin range, wait 1200 ms → `data-active="1"`, and `window.scrollY` is within 2% of the range of the 0.2222 point.
  - `focus scrolls to its scene`: focus the Order link of scene 2 (No. 03) via `locator.focus()`, wait 1500 ms → `data-active="2"`, and that link is inside the viewport.
  - `all four order links present`: `.stage a[href*="wa.me"]` count 4.
  - `nav link jumps over the pin`: from the top, click the header `Story` link, wait 2000 ms → `#story` top within ±80 px of 0.
  - `river spans the spacer`: `#nahra-river`'s bounding box height (`getBBox().height`) ≥ the `.pin-spacer` height, and the svg `height` attribute equals `.root` `scrollHeight` ±2.
  - `river does not loop refresh`: the test loads `/?qa`. River adds a `refresh` listener that increments `window.__refreshes`, but only when `location.search.includes('qa')`. Over 2 s after `networkidle`, the count is < 5.
  - `stage survives language switch`: on scene 2, click `عربي`, wait 1500 ms → `.stage` exists, `data-active="2"`, and `#scents-title` text is `الأربعة`.
  - `screenshots`: at pin progress 0, 0.25, 0.5, 0.75 and 1, save `test-results/stage-{p}.png` in EN and AR. These are for human review; they make no assertion.
  - `reduced motion uses the card row`: `.scent-row` is visible and `.stage` count is 0.
- [ ] **Step 6:** Run `npx playwright test stage --project=desktop`. Expected: FAIL.
- [ ] **Step 7: Build `ScentStage.jsx`** as `ScentStage({ t, ar, dir, arrow })`. It renders `<section id="scents" aria-labelledby="scents-title">` with `<ScentsHead t={t} />` followed by the `.stage` element.

  **Stage layout:** `height: 100svh`, a three-column grid `1fr minmax(0, 34vw) 1fr`, mirrored by `dir`.
  - Left: the number, Fraunces 300, `30vh`, `color: var(--terra)`. A `.stage__num` wrapper with `overflow: clip` holds a vertical strip of all four numbers, so the odometer is a `yPercent` move of the strip.
  - Center: the bottle in `.card__media`-style arch markup, using the `scent-NN` Picture.
  - Right: the same text block as a fallback card (name EN + AR, line, notes, size/price row, Order link).
  - Bottom: `.stage__ticks`, four 24 px brass ticks. The active tick has opacity 1; the others 0.3.

  **Scenes:** all four `<article>`s are absolutely stacked. Inactive scenes get `visibility: hidden` *after* their out-tween ends, which keeps them out of hit-testing but leaves them reachable by keyboard focus. Use `autoAlpha` on the text, not `display`.

  **Timeline** (a single `gsap.timeline` with a ScrollTrigger in `useLayoutEffect`, inside a `gsap.context`, deps `[lang]`):
  - Trigger options: `trigger: stageEl, pin: true, start: 'top top', end: '+=' + total * innerHeight` (where `total` is the sum of `WEIGHTS`), `scrub: 0.8, snap: { snapTo: snapPoints(WEIGHTS), duration: 0.6, ease: 'power2.inOut' }, refreshPriority: 1`.
  - `onUpdate` sets `stageEl.dataset.active = sceneAt(self.progress, WEIGHTS)`.
  - Each transition i → i+1 is placed at that scene's start and fills its segment:
    - The outgoing media closes: `clipPath inset(0 0 0 0 round 50vw 50vw 0 0) → inset(0 0 100% 0 …)`.
    - The incoming media opens from the base: `inset(100% 0 0 0) → inset(0 …)`.
    - Outgoing text lines go `yPercent 0 → 100`; incoming go `-100 → 0`, stagger 0.06.
    - The number strip moves `yPercent` to `-25 * (i + 1)`.
  - Scene 3's segment also tweens `.stage` `backgroundColor` to `var(--ink)` and the text color to `var(--paper)`. This hands into `#house`, whose background is `var(--ink)`. The spec says `--photo-dark`; `--ink` is the color House uses, so it's chosen here for the seamless handoff.
  - The local river is an `.stage__arch` path per scene: an arch outline 14 px outside the media, `stroke #9A6B2F`, `pathLength 1`. Its `strokeDashoffset` goes `1 → 0` over the first 60% of that scene's segment.
- [ ] **Step 8: Focus handling.** A `focusin` listener on `.stage` finds `closest('[data-scene]')` and computes the target `st.start + snapPoints(WEIGHTS)[i] * (st.end - st.start)`. It calls `getLenis()?.scrollTo(target, { duration: 0.8 })`, or `window.scrollTo(0, target)` when there is no Lenis.
- [ ] **Step 9: River stage mode** in `River.jsx` `build()`.
  - If `qe('stage')` exists, replace the whole scents branch. Let `sp = R(qe('stage').closest('.pin-spacer') ?? qe('stage'))`, then:
    ```
    p(mid, sc.t + 7 * vh, Bk)
    p(mid, sp.t, Dn)
    p(mid, sp.b, Dn)
    ```
    A straight vertical line through the spacer looks still while the stage is pinned.
  - Then continue with `p(xE, sp.b + 110, Dn)`, as the old branch ended.
  - Add `ScrollTrigger.addEventListener('refresh', onRefresh)`, where `onRefresh = () => { build(); update(); }`. It must not call `rebuild` (that would loop). Remove the listener in cleanup.
- [ ] **Step 10: `App.jsx`.** Render `{!narrow && !prefersReduced() ? <ScentStage {...ctx} /> : <Scents {...ctx} />}`. Phones keep the card row until Task 4.
- [ ] **Step 11:** Run `npm run test:unit && npx playwright test`. Expected: all pass in all projects. Open `test-results/stage-*.png` and check that scenes are not overlapping, nothing is clipped, and the AR layout is mirrored.
- [ ] **Step 12: Commit** `feat: pin scent stage on desktop with river stage mode`.

---

### Task 4: Phone stage

**Files:**
- Modify: `src/components/ScentStage.jsx`, `src/App.jsx`, `src/styles.css`
- Test: `tests/e2e/stage.spec.js` (add phone cases)

**Interfaces:**
- Consumes: everything from Task 3. `ScentStage` gains a `narrow: boolean` prop.

- [ ] **Step 1: Add e2e tests** (`phone` and `iphone` projects):
  - `phone stage pins without snap`: scroll to 30% of the pin range, wait 1200 ms → `scrollY` unchanged ±4 px, and `data-active="1"`.
  - `phone stack layout`: in scene 0, the number's and the media's boxes sit above the name's box (`number.bottom <= name.top`).
  - `resize across breakpoint leaves no orphan spacer`: desktop at 1440 on scene 1 → `setViewportSize(390, 844)`, wait 1000 ms → `.pin-spacer` count ≤ 1, with no horizontal overflow. Then back to 1440 → `.stage` exists and `.pin-spacer` count is 1.
- [ ] **Step 2:** Run `npx playwright test stage --project=phone`. Expected: FAIL (phones render the card row).
- [ ] **Step 3: Implement the phone variant.**
  - When `narrow`, the grid becomes one column: number + media on top (media `width: 64vw`, centered), text below. The number is `18vh`.
  - The pin `end` becomes `'+=' + total * 0.7 * innerHeight`, with `snap` omitted.
  - The timeline effect deps become `[lang, narrow]`, so a breakpoint change reverts and rebuilds the context. Reverting removes the pin-spacer.
  - `App.jsx`: change the condition to `!prefersReduced() ? <ScentStage {...ctx} /> : <Scents {...ctx} />`.
- [ ] **Step 4:** Run `npx playwright test`. Expected: all pass in all 4 projects.
- [ ] **Step 5: Commit** `feat: extend scent stage to phones`.

---

### Task 5: Budget check and handoff

**Files:**
- Modify: `docs/plans/2026-11-30-signature-experience-design.md` (append "After")

- [ ] **Step 1:** Run `npm run build`. Compare the gzip size of `dist/assets/index-*.js` with the baseline. Expected: delta ≤ 15 KB. If over, check the SplitText import path (`gsap/SplitText`) before cutting features.
- [ ] **Step 2:** Run Lighthouse mobile on `npm run preview`, in EN and in AR (`localStorage nahra-lang=ar`). Expected: LCP ≤ 2.5 s and CLS ≤ 0.05 in both.
- [ ] **Step 3:** Run a Chrome performance trace with CPU 4× slowdown while scrolling through the stage. Expected: no long frames over 50 ms during scrub. Over budget means remove `will-change` from inactive scenes, then re-measure.
- [ ] **Step 4:** Run `npm run test:unit && npx playwright test`. Expected: all green.
- [ ] **Step 5:** Append the After numbers to the design doc. Commit `docs: record signature experience budgets`.
- [ ] **Step 6:** Push `signature-experience`. Open the Vercel preview URL on a real phone (owner check), then open a PR to `main`.
