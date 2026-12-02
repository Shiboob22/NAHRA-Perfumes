import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('nahra-intro', '1'))
})

for (const [lang, title] of [['en', 'Named for the river.'], ['ar', 'من النهر أخذنا اسمنا.']]) {
  test(`the ${lang} headline stays readable through first scroll`, async ({ page }) => {
    await page.goto('/?lang=' + lang)
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toHaveAccessibleName(title)
    const original = await heading.innerHTML()
    await page.evaluate(() => window.scrollBy(0, 64))
    await expect(page.locator('html')).toHaveClass(/lenis/)
    await expect(heading.locator('.sp-line-mask, .sp-char, .sp-word')).toHaveCount(0)
    expect(await heading.innerHTML()).toBe(original)
    await expect(heading).toHaveAccessibleName(title)
  })
}

test('heading keeps its accessible name', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Named for the river.')
})

test('language switch preserves the Arabic headline', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'عربي' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('من النهر أخذنا اسمنا.')
  await expect(page.locator('#hero-title .sp-char')).toHaveCount(0)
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
  const accent = page.locator('.u-river')
  await expect.poll(() => accent.evaluate(el => getComputedStyle(el, '::after').transform)).toBe('none')
  expect(await accent.evaluate(el => getComputedStyle(el, '::after').height)).toBe('1px')
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('leaves text plain', async ({ page }) => {
    await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
    await page.waitForTimeout(500)
    expect(await page.locator('.u-river').evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none')
    await expect(page.locator('.sp-line, .sp-word, .sp-char')).toHaveCount(0)
  })
})

test('section titles are masked and the hero stays visible', async ({ page }) => {
  await page.goto('/')
  await page.locator('a.skip').focus()
  await page.keyboard.press('Shift')
  for (const sel of ['#scents-title', '#craft-title', '#faq-title', 'blockquote']) {
    const el = page.locator(sel)
    await expect(el.locator('.sp-line').first()).toBeAttached()
  }
  await expect(page.locator('[data-split]:not(.is-split)')).toHaveCount(0)
  const clips = await page.evaluate(() => [...document.querySelectorAll('#craft-title .sp-line-mask')].map(e => getComputedStyle(e).overflowX))
  expect(clips.length).toBeGreaterThan(0)
  expect(clips.every(c => c === 'clip')).toBe(true)
  await expect(page.locator('#hero-title span').first()).toHaveCSS('visibility', 'visible')
})
