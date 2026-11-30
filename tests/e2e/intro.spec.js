import { test, expect } from '@playwright/test'

const overlay = (page) => page.locator('[data-intro-overlay]')

test('plays once then removes itself', async ({ page }) => {
  await page.goto('/')
  await expect(overlay(page)).toBeAttached()
  await expect(overlay(page)).not.toBeAttached({ timeout: 2500 })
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
