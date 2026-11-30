# NAHRA Website Performance Implementation Plan

> **For agentic workers:** Use the superpowers executing-plans or subagent-driven-development skill when implementation is authorized. Check off each phase after collecting its acceptance evidence.

**Goal**

Make the NAHRA landing page fast to see and responsive to use on midrange phones while preserving its bilingual content, perfume photography, and signature motion.

**Architecture**

Keep the React and Vite site. Remove redundant browser work from startup, make the hero visible immediately, and move decorative motion off the critical path. Serve correctly sized images and language-specific fonts from the same origin.

**Stack**

React 18, Vite 5, GSAP and ScrollTrigger, Lenis, responsive AVIF/WebP, Chromium, and Lighthouse.

## Baseline and requirements

Three cold production-preview Lighthouse runs per profile at commit `4e7532d` produced these medians. The local network policy blocked Google Fonts, so the baseline uses fallback typography.

| Measure | Mobile baseline | Desktop baseline | Proposed mobile release target |
|---|---:|---:|---:|
| Lighthouse performance | 73 | 91 | ≥95 median |
| Largest Contentful Paint | 2.94 s | 0.71 s | ≤2.0 s |
| Total Blocking Time | 955 ms | 242 ms | ≤150 ms |
| Cumulative Layout Shift | 0 | 0 | ≤0.02 |
| Startup JavaScript transfer | 108 KiB | 108 KiB | ≤75 KiB gzip-equivalent |
| Measured page-load transfer | 346 KiB | 343 KiB | ≤300 KiB including active-language fonts |

Aim for 1.5 s LCP and 100 ms TBT after the release targets are stable. Check the full page-load transfer at the pinned mobile viewport using the same Lighthouse measurement window. Record bytes for all JavaScript requested before LCP, including any motion chunk. Also retain a same-host, same-font-mode comparison with the existing baseline to isolate code and asset changes.

A separate Chromium diagnostic counted 2,103 calls to the river path's `getPointAtLength` during startup in each motion mode. The calls took roughly 1.02 s with animation and 0.90 s with reduced motion in that instrumented run. The same load performs three rounds of 701 calls. Treat these timings as profiling evidence and use Lighthouse for release comparisons. Lighthouse also estimated about 60 KiB of savings across two mobile scent images.

Preserve English and Arabic copy, direction and language preference, the four product cards, FAQ toggles, keyboard navigation, WhatsApp link behavior, and existing responsive compositions. Keep the river recognizable and the reduced-motion experience static. Compare both languages with the intended fonts before visual sign-off.

## Phase 1 · Eliminate redundant river geometry work

**Files**

`src/components/River.jsx` and `src/lib/motion.js` where refresh ownership needs to change.

- [ ] Record a startup trace and the SVG sampling count on the original production build. Capture river screenshots at the top, midway through the story, and at the footer in English and Arabic.
- [ ] Separate layout invalidation from scroll updates. Coalesce load, font, resize, breakpoint, and FAQ events into one rebuild per actual layout change. Base the comparison on content geometry independent of the SVG's own dimensions. Remove timer-driven duplicate builds and make pending callbacks safe across language switches and unmounts.
- [ ] In reduced-motion mode, build the static path and skip the sampling table and scroll listener. In normal mode, build the path separately from the progress lookup. Derive the lookup from the existing Bézier segments with bounded, adaptive sampling if the trace shows browser SVG queries still dominate. Batch reads before DOM writes and refresh ScrollTrigger once per actual change.
- [ ] Verify zero `getPointAtLength` calls in reduced motion and at most one lookup rebuild for a settled initial layout. Verify the river updates after an FAQ opens, a phone rotates, or the user switches to Arabic. Confirm scroll progress remains monotone and the complete path is visible at the footer.
- [ ] Rerun the production build and mobile audits. Use ≤300 ms mobile median TBT as the checkpoint before moving to the hero and delivery work. If it misses, profile remaining long tasks and identify their owners before tuning assets.

## Phase 2 · Make the hero and controls usable at first render

**Files**

`src/main.jsx`, `src/App.jsx`, `src/lib/lang.js`, `src/lib/motion.js`, `src/components/Hero.jsx`, and `src/styles.css`.

- [ ] Make the hero image, copy, and calls to action available on first paint. Keep the entrance treatment on decorative elements and preserve the approved composition at wide, mid, and portrait breakpoints.
- [ ] Move the lightweight reduced-motion query out of the GSAP module so language state and the static rendering path have no eager dependency on it. Profile and defer Lenis, GSAP, and ScrollTrigger behind a single enhancement entry. Provide native anchor navigation while enhancements load and keep scroll position stable when they initialize.
- [ ] Use a cold trace and browser coverage to confirm the initial module graph and long-task reductions. Under slow CPU and network, click the navigation, language control, FAQ, and order link before the motion module finishes loading. Repeat with the motion request failed. Verify a functioning static experience and check that the motion-enabled experience still works after enhancement.
- [ ] Run the production build and repeat mobile Lighthouse. Compare the initial JavaScript budget and LCP against the release targets before optimizing delivery.

## Phase 3 · Tighten images and fonts

**Files**

`index.html`, `src/components/Picture.jsx`, `src/components/Scents.jsx`, `src/styles.css`, and licensed files under `public/assets/`.

- [ ] At representative mobile and desktop widths, log each critical image's `currentSrc`, rendered width, device pixel ratio, transfer size, and request priority. Correct the scent cards' `sizes` to match actual card width. Add smaller candidates only where the corrected selection still downloads oversized assets, keeping the existing fallback formats and intrinsic layout sizing.
- [ ] At each hero breakpoint, confirm that the preload matches the rendered AVIF candidate and each navigation requests one hero image. Keep the hero request high priority and defer below-fold imagery until near the viewport. Inspect the photos at common phone DPRs before accepting any change to compression.
- [ ] Source the existing font families and weights as licensed WOFF2 files. Keep source and license records, preserve Arabic glyph coverage, and subset where visual and shaping checks pass. Load only the active language's needed font files initially, use suitable fallbacks, and preload only a face that measurements show is critical. Test saved Arabic preference on reload and switching languages over a slow network.
- [ ] Compare before and after screenshots in both directions with the intended fonts. Verify no clipped Arabic text, missing glyphs, duplicate hero requests, or new layout shifts. Confirm the ≤300 KiB mobile transfer budget on the same test profile.

## Phase 4 · Validate hosting and prevent regressions

**Files**

A performance config under `scripts/` and a CI workflow under `.github/workflows/` once the CI and deployment environments are confirmed.

- [ ] Build with `npm ci` and `npm run build`. Pin Lighthouse and Chromium in CI and run three cold navigations per profile against the production build. Save the reports and traces and evaluate medians. Use a consistent runner and preserve the viewport, throttling, and font configuration.
- [ ] Exercise a midrange Android device on a constrained connection. Check cold load, scent-card scrolling, navigation, language toggle, FAQ, and WhatsApp link behavior. Repeat a desktop smoke pass and a reduced-motion pass.
- [ ] On a staging URL when available, verify compression, immutable caching for content-hashed assets, short-lived HTML caching, and same-origin fonts. Retest there after deployment before interpreting local scores as production performance.
- [ ] Gate changes on the key budgets after the benchmark is stable. Use a desktop median of ≥95 and preserve desktop LCP at ≤1.0 s. If compatible field data is available after release, check mobile p75 LCP ≤2.5 s, INP ≤200 ms, and CLS ≤0.1. Record field INP as pending until there are enough real visits to measure it.
- [ ] Review each phase with its saved report and visual comparisons, so it can ship or be reverted independently.

## Architecture decision if targets remain out of reach

The existing Vite build keeps implementation risk low and lets the first two phases address the observed bottleneck directly. If repeatable traces after those phases show that client rendering still keeps meaningful content behind JavaScript, evaluate build-time HTML with the existing React components and hydrate only interactive sections. Test both languages and the persisted language preference before choosing that path.

## Implementation verification

The production preview passed all 14 browser checks and the local Lighthouse budgets with the intended fonts. Each Lighthouse column below is the median of three cold Chromium runs.

| Measure | Mobile | Desktop |
|---|---:|---:|
| Lighthouse performance | 98 | 100 |
| Largest Contentful Paint | 1.96 s | 0.51 s |
| Total Blocking Time | 105 ms | 0 ms |
| Cumulative Layout Shift | 0.00053 | 0.00031 |
| JavaScript requested before LCP | 1.63 KiB | 1.63 KiB |
| Measured page-load transfer | 262 KiB | 289 KiB |

The mobile transfer and blocking-time targets were met before prerendering. A trace still showed the downloaded hero waiting on client rendering, so the build now emits both language variants. The selected variant paints before React loads, with early language choices carried into hydration. Navigation or scrolling can activate the client while the hero is in flight. Decorative motion starts on input or scroll, and the first gesture uses the browser's native behavior while it loads.

The workflow passed Actionlint validation. The cloud policy blocked the Playwright browser download, so the local benchmark used system Chromium 156. The first hosted CI run, a physical Android pass, staging delivery checks, and production field data are pending.
