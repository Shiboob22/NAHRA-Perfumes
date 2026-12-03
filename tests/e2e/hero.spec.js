import { test, expect } from '@playwright/test';

const film = page => page.locator('.hero__film');
const poster = page => page.locator('.hero__image');
const isFilm = url => /\/assets\/hero\/.*\.(m4s|mp4|webm)$/.test(url);

test('autoplays the responsive hero silently and continues across the loop', async ({ page }, testInfo) => {
  const requests = [];
  page.on('request', request => {
    if (isFilm(request.url())) requests.push(request.url());
  });
  await page.goto('/?lang=en', { waitUntil: 'domcontentloaded' });

  const wide = testInfo.project.name === 'desktop';
  await expect(film(page)).toHaveCount(1, { timeout: 4000 });
  await expect.poll(() => film(page).evaluate(video => [
    video.videoWidth, video.videoHeight, video.muted, video.loop, video.playsInline,
    video.paused, video.currentTime > 0.2,
  ])).toEqual(wide ? [1920, 1080, true, true, true, false, true] : [1080, 1920, true, true, true, false, true]);
  const ratio = wide ? '16x9' : '9x16';
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every(url => url.includes(ratio))).toBe(true);

  await film(page).evaluate(video => { video.currentTime = video.duration - 0.2; });
  await expect.poll(() => film(page).evaluate(video => !video.paused && video.currentTime < 1)).toBe(true);
  await page.getByRole('button', { name: 'Pause film' }).click();
  await expect.poll(() => film(page).evaluate(video => video.paused)).toBe(true);
  await page.getByRole('button', { name: 'Play film' }).click();
  await expect.poll(() => film(page).evaluate(video => video.paused)).toBe(false);
});

test('reduced motion uses only the matching poster and stops a playing film when enabled', async ({ page }, testInfo) => {
  const requests = [];
  page.on('request', request => {
    if (isFilm(request.url())) requests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en');
  const ratio = testInfo.project.name === 'desktop' ? '16x9' : '9x16';
  await expect.poll(() => poster(page).evaluate((img, ratio) => img.naturalWidth > 0 && img.currentSrc.includes(ratio), ratio)).toBe(true);
  await expect(film(page)).toHaveCount(0);
  expect(requests).toEqual([]);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.getByRole('button', { name: 'Pause film' })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(film(page)).toHaveCount(0);
  await expect(poster(page)).toBeVisible();
});

test('the poster and homepage stay usable when both video formats fail', async ({ page }, testInfo) => {
  const failed = [];
  await page.route(isFilm, route => {
    failed.push(new URL(route.request().url()).pathname.split('.').at(-1));
    return route.abort();
  });
  await page.goto('/?lang=en');
  const ratio = testInfo.project.name === 'desktop' ? '16x9' : '9x16';
  await expect.poll(() => poster(page).evaluate((img, ratio) => img.naturalWidth > 0 && img.currentSrc.includes(ratio), ratio)).toBe(true);
  await expect.poll(() => [...new Set(failed)].sort()).toEqual(['mp4', 'webm']);
  await expect(film(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('#top').getByRole('link', { name: 'Explore the four scents' })).toBeVisible();
});

test('the portrait poster covers the intro before video starts automatically', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'desktop');
  await page.addInitScript(() => {
    window.playedBehindIntro = false;
    document.addEventListener('playing', event => {
      if (event.target.matches('.hero__film') && document.documentElement.classList.contains('intro-active')) {
        window.playedBehindIntro = true;
      }
    }, true);
  });
  await page.goto('/?lang=en');
  await expect(page.getByRole('button', { name: 'Pause film' })).toBeVisible();
  expect(await page.evaluate(() => window.playedBehindIntro)).toBe(false);
});

test('the portrait film starts with one segment instead of downloading the complete loop', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'desktop');
  const requests = [];
  page.on('request', request => {
    if (isFilm(request.url())) requests.push(new URL(request.url()).pathname);
  });
  await page.goto('/?lang=en');
  await expect.poll(() => film(page).evaluate(video => video.currentTime > 0.15 && !video.paused)).toBe(true);
  expect(requests.map(path => path.split('/').at(-1))).toEqual(['01.mp4']);
});

for (const lang of ['en', 'ar']) {
  test(`the hero copy leaves the portrait film clear in ${lang}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'desktop');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=' + lang);
    const copy = page.locator('.hero__copy');
    const media = page.locator('.hero__media');
    const panel = await copy.boundingBox();
    const frame = await media.boundingBox();
    expect(panel.y + panel.height).toBeLessThanOrEqual(frame.y + 1);
    expect(frame.width / frame.height).toBeCloseTo(9 / 16, 2);
    expect(await media.evaluate(element => getComputedStyle(element, '::after').content)).toBe('none');
    await expect(copy.locator('a')).toHaveAttribute('href', '#scents');
  });

  test(`the house section pairs the No. 04 portrait and macro in ${lang}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=' + lang);
    const house = page.locator('#house');
    await expect(house).toHaveAttribute('aria-labelledby', 'house-title');
    await expect(house.getByRole('heading')).toContainText(lang === 'ar' ? 'نهرة' : 'NAHRA');
    await expect(house.locator('a[href^="/scents/nahra"]')).toHaveAttribute('href', '/scents/nahra?lang=' + lang);
    const portrait = house.locator('.house__portrait img');
    const macro = house.locator('.house__macro img');
    for (const [image, name] of [[portrait, 'feature-04'], [macro, 'gallery-04-macro']]) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img, asset) => img.naturalWidth > 0 && img.currentSrc.includes(asset), name)).toBe(true);
    }
    const copy = await house.locator('.house__intro').boundingBox();
    const mainImage = await portrait.boundingBox();
    const detail = await macro.boundingBox();
    if (testInfo.project.name === 'desktop') {
      if (lang === 'ar') expect(mainImage.x + mainImage.width).toBeLessThan(copy.x);
      else expect(copy.x + copy.width).toBeLessThan(mainImage.x);
    } else {
      expect(copy.y + copy.height).toBeLessThan(mainImage.y);
    }
    expect(mainImage.y + mainImage.height).toBeLessThan(detail.y);
  });
}
