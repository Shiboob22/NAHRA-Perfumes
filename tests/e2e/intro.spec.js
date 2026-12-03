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

for (const lang of ['en', 'ar']) {
  test(`official stacked logo appears in the ${lang} intro`, async ({ page }) => {
    await page.goto('/?lang=' + lang, { waitUntil: 'commit' })
    const logo = overlay(page).locator('.intro__content > svg')
    await expect(logo).toBeVisible()
    await expect(logo).toHaveAttribute('viewBox', '0 0 106.3 87.4')
  })
}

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

test('hero poster loads under the intro', async ({ page }) => {
  await page.goto('/')
  await expect
    .poll(() => page.evaluate(() => performance.getEntriesByType('resource').some((e) => /\/assets\/hero\/[^/]+_Poster_v\d+\.(avif|webp)$/.test(e.name))), { timeout: 1000 })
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

test('the two-by-two phone collection opens each bottle in the chosen language', async ({ page }, testInfo) => {
  test.skip(!['phone', 'iphone'].includes(testInfo.project.name))
  for (const lang of ['en', 'ar']) {
    for (const slug of ['abnous', 'asal', 'zahr', 'nahra']) {
      await page.goto('/?lang=' + lang + '#scents')
      const choice = page.locator('.dusk__choice[href*="/' + slug + '?"]')
      await expect(choice.locator('.dusk__card-notes')).toBeVisible()
      await expect(choice).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)')
      const placements = await page.locator('.dusk__choice').evaluateAll(cards => cards.map(card => {
        const { x, y } = card.getBoundingClientRect()
        return [x, y]
      }))
      const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = placements
      expect([x2, x3, y1, y3]).toEqual([x0, x1, y0, y2])
      expect(y2).toBeGreaterThan(y0)
      expect(lang === 'ar' ? x0 > x1 : x0 < x1).toBe(true)
      await choice.click()
      await expect(page).toHaveURL(new RegExp('/scents/' + slug + '\\?lang=' + lang + '$'))
    }
  }
})

test('the desktop collection keeps its separate note selection', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop')
  await page.goto('/?lang=en#scents')
  await page.locator('#note-zahr').click()
  await expect(page.locator('#note-zahr')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#scent-reflection h3')).toContainText('ZAHR')
})
