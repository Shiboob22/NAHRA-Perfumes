import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('nahra-intro', '1'))
})

test('EN hero split by chars', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  await expect(page.locator('#hero-title .sp-char')).toHaveCount(17)
})

test('no intro on reload, AR hero split by words', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('nahra-lang', 'ar'))
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  await expect(page.locator('#hero-title .sp-word').first()).toBeAttached()
  await expect(page.locator('#hero-title .sp-char')).toHaveCount(0)
  expect(await page.locator('#hero-title .sp-word').count()).toBeGreaterThanOrEqual(4)
})

test('heading keeps its accessible name', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Named for the river.')
})

test('language switch re-splits', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  await expect(page.locator('#hero-title .sp-char').first()).toBeAttached()
  await page.getByRole('button', { name: 'عربي' }).click()
  await expect(page.locator('#hero-title .sp-word').first()).toBeAttached()
  await expect.poll(() => page.locator('#hero-title .sp-word').count()).toBeGreaterThanOrEqual(4)
  await expect(page.locator('#hero-title .sp-char')).toHaveCount(0)
  await expect(page.locator('#hero-title')).toContainText('النهر')
})

test('quote lights by scroll', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  const lastOpacity = () => page.evaluate(() => {
    const w = document.querySelectorAll('blockquote .sp-word')
    return parseFloat(getComputedStyle(w[w.length - 1]).opacity)
  })
  const scrollTo = async (frac) => {
    await page.evaluate((f) => {
      const top = document.querySelector('blockquote').getBoundingClientRect().top + window.scrollY
      window.scrollTo(0, top - window.innerHeight * f)
    }, frac)
    await page.waitForTimeout(500)
  }
  await page.locator('blockquote .sp-word').last().waitFor({ state: 'attached' })
  await scrollTo(0.8)
  expect(await lastOpacity()).toBeLessThan(0.5)
  await scrollTo(0.2)
  expect(await lastOpacity()).toBeGreaterThan(0.9)
})

test('river underline draws', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  await page.waitForTimeout(2500)
  const t = await page.evaluate(() => getComputedStyle(document.querySelector('.u-river'), '::after').transform)
  expect(t).toBe('matrix(1, 0, 0, 1, 0, 0)')
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('leaves text plain', async ({ page }) => {
    await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
    await page.waitForTimeout(500)
    await expect(page.locator('.sp-line, .sp-word, .sp-char')).toHaveCount(0)
  })
})

test('hero and titles are masked and never left hidden', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  for (const sel of ['#hero-title', '#scents-title', '#craft-title', '#faq-title', 'blockquote']) {
    const el = page.locator(sel)
    await expect(el.locator('.sp-line').first()).toBeAttached()
  }
  await expect(page.locator('[data-split]:not(.is-split)')).toHaveCount(0)
  const clips = await page.evaluate(() => [...document.querySelectorAll('#hero-title .sp-line-mask')].map(e => getComputedStyle(e).overflowX))
  expect(clips.length).toBeGreaterThan(0)
  expect(clips.every(c => c === 'clip')).toBe(true)
  await expect(page.locator('#hero-title span').first()).toHaveCSS('visibility', 'visible')
})
