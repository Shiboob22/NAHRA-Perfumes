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
  await page.goto('/', { waitUntil: 'commit' })
  await expect(overlay(page)).toBeAttached()
  await expect(page.locator('html')).toHaveClass(/lenis-stopped/)
  await expect(overlay(page)).not.toBeAttached({ timeout: 2500 })
  await expect(page.locator('html')).not.toHaveClass(/lenis-stopped/)
})

test('RTL: EN letters still run N-A-H-R-A left to right', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('nahra-lang', 'ar'))
  await page.goto('/')
  const xs = await page.locator('[data-intro-en] > span').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x))
  expect(xs).toHaveLength(5)
  expect(xs).toEqual([...xs].sort((a, b) => a - b))
  expect(await page.locator('[data-intro-en] > span').allTextContents()).toEqual(['N', 'A', 'H', 'R', 'A'])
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
