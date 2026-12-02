import { test, expect } from '@playwright/test'

const overlay = (page) => page.locator('[data-intro-overlay]')

test('plays once then removes itself', async ({ page }) => {
  // record attachment in-page so a slow runner can't miss the 1.6 s window
  await page.addInitScript(() => {
    new MutationObserver(() => {
      if (document.querySelector('[data-intro-overlay]')) window.__introSeen = true
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto('/', { waitUntil: 'commit' })
  await page.waitForFunction(() => window.__introSeen === true)
  await expect(overlay(page)).not.toBeAttached({ timeout: 2500 })
})

test('scroll is locked during the intro only', async ({ page }) => {
  // record in-page so a slow runner can't miss the short intro window
  await page.addInitScript(() => {
    const check = () => {
      const html = document.documentElement
      if (document.querySelector('[data-intro-overlay]') && html.classList.contains('intro-active')) window.__lockedDuringIntro = true
    }
    new MutationObserver(check).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })
  })
  await page.goto('/', { waitUntil: 'commit' })
  await page.waitForFunction(() => window.__lockedDuringIntro === true)
  await expect(overlay(page)).not.toBeAttached({ timeout: 2500 })
  await expect(page.locator('html')).not.toHaveClass(/intro-active/)
})

test('RTL: EN letters still run N-A-H-R-A left to right', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('nahra-lang', 'ar'))
  // capture in-page: on a slow runner the intro can be gone by the time goto('/') resolves
  await page.addInitScript(() => {
    new MutationObserver(() => {
      const els = [...document.querySelectorAll('[data-intro-en] > span')]
      if (els.length === 5 && !window.__intro) window.__intro = { xs: els.map((e) => e.getBoundingClientRect().x), text: els.map((e) => e.textContent) }
    }).observe(document, { childList: true, subtree: true })
  })
  await page.goto('/', { waitUntil: 'commit' })
  await page.waitForFunction(() => window.__intro)
  const { xs, text } = await page.evaluate(() => window.__intro)
  expect(xs).toHaveLength(5)
  expect(xs).toEqual([...xs].sort((a, b) => a - b))
  expect(text).toEqual(['N', 'A', 'H', 'R', 'A'])
})

test('no intro on reload', async ({ page }) => {
  await page.goto('/')
  await expect(overlay(page)).not.toBeAttached({ timeout: 2500 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(overlay(page)).toHaveCount(0)
})

test('skip on click', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(300)
  await page.mouse.click(10, 10)
  await expect(overlay(page)).not.toBeAttached({ timeout: 400 })
})

test('reduced motion never shows it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(overlay(page)).toHaveCount(0)
})

test('hero image loads under the intro', async ({ page }) => {
  await page.goto('/')
  await expect
    .poll(() => page.evaluate(() => performance.getEntriesByType('resource').some((e) => e.name.includes('hero-collection'))), { timeout: 1000 })
    .toBe(true)
})

test('intro finishes independently of the interactive app', async ({ page }) => {
  await page.route('**/assets/hydrate-*.js', route => route.abort())
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(overlay(page)).toBeVisible()
  await expect(overlay(page)).not.toBeAttached()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('blocked session storage leaves the homepage usable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', {
    get() { throw new DOMException('Blocked', 'SecurityError') }
  }))
  await page.goto('/')
  await expect(overlay(page)).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveClass(/intro-active/)
})

test('scent taps give local feedback and open each selected bottle', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  for (const lang of ['en', 'ar']) {
    for (const slug of ['abnous', 'asal', 'zahr', 'nahra']) {
      await page.goto('/?lang=' + lang + '#scents')
      const choice = page.locator('.dusk__choice[href*="/' + slug + '?"]')
      const note = page.locator('#note-' + slug)
      await expect(choice).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)')
      await note.tap()
      await expect(note).toHaveAttribute('aria-pressed', 'true')
      await choice.tap()
      await expect(page).toHaveURL(new RegExp('/scents/' + slug + '\\?lang=' + lang + '$'))
    }
  }
})
