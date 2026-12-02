import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

const url = process.env.NAHRA_PREVIEW_URL ?? 'http://127.0.0.1:4173/';
const slowMobile = { viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true };
let browser;

before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? chromium.executablePath(),
    args: ['--force-effective-connection-type=3G'],
  });
});
after(async () => { await browser?.close(); });

async function withPage(options, exercise) {
  const page = await browser.newPage(options);
  try {
    await exercise(page);
  } finally {
    await page.close();
  }
}

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`river tracks the layout and scroll with ${reducedMotion}`, async () => {
    await withPage({ ...slowMobile, reducedMotion }, async page => {
      // Hold font metrics steady to distinguish duplicate work from a genuine font reflow.
      await page.route('**/*.woff2', route => route.abort());
      await page.addInitScript(() => {
        window.riverActivity = { pathWrites: 0, nativeSamples: 0 };
        const sample = SVGGeometryElement.prototype.getPointAtLength;
        SVGGeometryElement.prototype.getPointAtLength = function (...args) {
          if (this.id === 'nahra-river') window.riverActivity.nativeSamples++;
          return sample.apply(this, args);
        };
        const write = Element.prototype.setAttribute;
        Element.prototype.setAttribute = function (name, value) {
          if (this.id === 'nahra-river' && name === 'd') window.riverActivity.pathWrites++;
          write.call(this, name, value);
        };
      });
      await page.goto(url);
      const path = page.locator('#nahra-river');
      await page.waitForFunction(() => document.querySelector('#nahra-river')?.hasAttribute('d'));
      await page.waitForTimeout(850); // Includes the former late rebuild at 600 ms.
      assert.deepEqual(await page.evaluate(() => window.riverActivity), { pathWrites: 1, nativeSamples: 0 });
      const original = await path.getAttribute('d');
      const start = Number(await path.getAttribute('stroke-dashoffset'));
      if (reducedMotion === 'reduce') assert.equal(start, 0);
      else assert.ok(start > 0);

      let offset = start;
      for (const fraction of [0.33, 0.67, 1]) {
        await page.evaluate(fraction => window.scrollTo(0, document.documentElement.scrollHeight * fraction), fraction);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const next = Number(await path.getAttribute('stroke-dashoffset'));
        assert.ok(next <= offset);
        offset = next;
      }
      await page.waitForFunction(() => Number(document.querySelector('#nahra-river').getAttribute('stroke-dashoffset')) === 0);
      if (reducedMotion === 'no-preference') await page.waitForFunction(() => document.documentElement.classList.contains('lenis'));

      await page.locator('#faq summary').first().click();
      await waitForRiverChange(page, original);
      const expanded = await path.getAttribute('d');
      await page.locator('button[lang=ar]').click();
      await page.waitForFunction(() => document.documentElement.dir === 'rtl');
      await waitForRiverChange(page, expanded);
      const rtl = await path.getAttribute('d');
      await page.setViewportSize({ width: 844, height: 390 });
      await waitForRiverChange(page, rtl);
    });
  });
}

function waitForRiverChange(page, previous) {
  return page.waitForFunction(d => document.querySelector('#nahra-river').getAttribute('d') !== d, previous);
}

test('hero and controls work before and after a failed motion request', async () => {
  await withPage(slowMobile, async page => {
    let requests = 0, unblock;
    const release = new Promise(resolve => { unblock = resolve; });
    await page.route(/\/motion-[\w-]+\.js$/, async route => {
      requests++;
      await release;
      await route.abort();
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.locator('#hero-title').waitFor();
      const hero = await page.locator('#top').evaluate(root => ({
        text: getComputedStyle(root.querySelector('#hero-title span')).opacity,
        clip: getComputedStyle(root.querySelector('img')).clipPath,
        controls: getComputedStyle(root.querySelector('.ctas')).opacity,
      }));
      assert.deepEqual(hero, { text: '1', clip: 'none', controls: '1' });
      await page.waitForLoadState('load');
      await page.waitForTimeout(240);
      assert.equal(requests, 0);

      await page.locator('a.skip').focus();
      await page.keyboard.press('Enter');
      await page.waitForURL('**/#main');
      await page.waitForFunction(() => document.activeElement.id === 'main');
      await page.locator('button[lang=ar]').click();
      await page.waitForFunction(() => document.documentElement.dir === 'rtl');
      assert.ok(requests > 0);
      const failed = page.waitForEvent('requestfailed', { predicate: request => /\/motion-[\w-]+\.js$/.test(request.url()) });
      unblock();
      await failed;
      await page.locator('#faq summary').first().click();
      assert.equal(await page.locator('#faq details').first().getAttribute('open'), '');
      assert.ok(await page.locator('#order .order__terms').last().isVisible());
      assert.equal(await page.locator('#order a[href*="wa.me"]').count(), 0);
      assert.equal(await page.locator('#scents a.dusk__choice').count(), 4);
      await page.reload();
      await page.waitForFunction(() => document.documentElement.dir === 'rtl');
      assert.deepEqual(errors, []);
    } finally {
      unblock();
    }
  });
});

const viewports = [
  { lang: 'en', width: 412, height: 823, dpr: 1.75, portrait: true },
  { lang: 'ar', width: 390, height: 844, dpr: 2, portrait: true },
  { lang: 'en', width: 800, height: 920, dpr: 1.5, portrait: false },
  { lang: 'ar', width: 1100, height: 1500, dpr: 1, portrait: false },
];

for (const { lang, width, height, dpr, portrait } of viewports) {
  test(`responsive images and local typography work at ${width}×${height} in ${lang}`, async () => {
    await withPage({ viewport: { width, height }, deviceScaleFactor: dpr, reducedMotion: 'reduce' }, async page => {
      const requests = [];
      page.on('request', request => requests.push(request.url()));
      await page.addInitScript(lang => localStorage.setItem('nahra-lang', lang), lang);
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector('#top picture img')?.naturalWidth > 0);
      await page.locator('#scents .dusk__bottle').first().scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('#scents .dusk__bottle').naturalWidth > 0);

      const result = await page.evaluate(async () => {
        await document.fonts.ready;
        const img = document.querySelector('#scents .dusk__bottle');
        return {
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          fonts: Array.from(document.fonts).filter(face => face.status === 'loaded').map(face => face.family),
          image: img.currentSrc,
          width: img.clientWidth,
          viewportFitted: document.documentElement.scrollWidth <= window.innerWidth + 1,
        };
      });
      assert.equal(result.lang, lang);
      assert.equal(result.dir, lang === 'ar' ? 'rtl' : 'ltr');
      assert.ok(result.fonts.includes(lang === 'ar' ? 'Reem Kufi' : 'Fraunces'));
      assert.ok(result.viewportFitted);
      assert.ok(requests.every(request => !/fonts\.(gstatic|googleapis)\.com/.test(request)));
      const hero = requests.filter(request => /\/hero-collection.*\.(avif|webp|png)$/.test(request));
      assert.equal(hero.length, 1);
      assert.equal(hero[0].includes('portrait'), portrait);
      const candidate = Number(result.image.match(/-(\d+)\.(?:avif|webp)$/)?.[1]);
      assert.ok(candidate <= result.width * dpr * 1.25);
    });
  });
}

test('deep-section photography waits for an approaching mobile viewport', async () => {
  await withPage({ ...slowMobile, reducedMotion: 'reduce' }, async page => {
    const images = [];
    page.on('request', request => {
      if (/\/(feature-04|story-nile)-\d+\.(avif|webp)$/.test(request.url())) images.push(request.url());
    });
    await page.goto(url);
    await page.locator('#hero-title').waitFor();
    await page.waitForTimeout(600);
    assert.deepEqual(images, []);
    await page.locator('#story img').first().scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#story img').naturalWidth > 0);
    assert.ok(images.some(image => image.includes('story-nile-')));
  });
});

for (const lang of ['en', 'ar']) {
  test(`the ${lang} static page paints without waiting for the React entry`, async () => {
    await withPage(slowMobile, async page => {
      await page.addInitScript(lang => localStorage.setItem('nahra-lang', lang), lang);
      await page.route('**/assets/index-*.js', route => route.abort());
      await page.goto(url);
      await page.waitForFunction(() => document.querySelector('#top img')?.naturalWidth > 0);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
      assert.ok(await page.locator('#hero-title').isVisible());
      assert.match(await page.locator('#top img').evaluate(img => img.currentSrc), /hero-collection-portrait/);
      assert.equal(await page.locator('#scents a.dusk__choice').count(), 4);
    });
  });
}

test('a language choice survives a slow React download without replacing the hero', async () => {
  await withPage(slowMobile, async page => {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route('**/assets/hydrate-*.js', async route => {
      await held;
      await route.continue();
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      const requested = page.waitForRequest('**/assets/hydrate-*.js');
      await page.goto(url, { waitUntil: 'commit' });
      await page.locator('#hero-title').evaluate(hero => { window.initialHero = hero; });
      await page.locator('button[lang=ar]').click();
      await requested;
      release();
      await page.waitForFunction(() => document.documentElement.dir === 'rtl');
      assert.ok(await page.locator('#hero-title').evaluate(hero => hero === window.initialHero));
      assert.deepEqual(errors, []);
    } finally {
      release();
    }
  });
});

test('the static language control retains a choice before the bootstrap downloads', async () => {
  await withPage(slowMobile, async page => {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route('**/assets/index-*.js', async route => {
      await held;
      await route.continue();
    });
    try {
      await page.goto(url, { waitUntil: 'commit' });
      await page.locator('button[lang=ar]').click();
      release();
      await page.waitForFunction(() => document.documentElement.dir === 'rtl', undefined, { timeout: 3000 });
    } finally {
      release();
    }
  });
});

test('the responsive bottle is sharp on a high-density desktop', async () => {
  await withPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }, async page => {
    await page.goto(url);
    const image = page.locator('#scents .dusk__bottle').first();
    await image.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#scents .dusk__bottle').naturalWidth > 0);
    const { pixels, source } = await image.evaluate(img => ({ pixels: img.clientWidth * devicePixelRatio, source: img.currentSrc }));
    assert.ok(Number(source.match(/-(\d+)\.webp$/)?.[1]) >= pixels * 0.9, `${source} is below the rendered ${pixels} px`);
  });
});

test('scrolling can activate the page while the hero photo is stalled', async () => {
  await withPage(slowMobile, async page => {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route(/\/assets\/hero-collection.*\.(avif|webp|png)$/, async route => {
      await held;
      await route.continue();
    });
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.locator('#story').evaluate(story => story.scrollIntoView());
      await page.waitForFunction(() => document.querySelector('#story img')?.naturalWidth > 0, undefined, { timeout: 3000 });
    } finally {
      release();
    }
  });
});

for (const lang of ['en', 'ar']) {
  test('all four scent links retain the bottle and language through delivery in ' + lang, async () => {
    await withPage({ ...slowMobile, reducedMotion: 'reduce' }, async page => {
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const [index, slug] of ['abnous', 'asal', 'zahr', 'nahra'].entries()) {
        const number = String(index + 1).padStart(2, '0');
        await page.goto(new URL('/?lang=' + lang + '#scents', url).href);
        await page.locator('.dusk__choice').nth(index).click();
        await page.waitForURL('**/scents/' + slug + '?lang=' + lang);
        await page.locator('.product-copy a[href*="/delivery"]').click();
        await page.waitForURL('**/delivery?lang=' + lang + '&scent=' + number);
        assert.match(await page.locator('.delivery-bottle a').getAttribute('href'), new RegExp('/scents/' + slug));
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
      }
      assert.deepEqual(errors, []);
    });
  });
}

for (const lang of ['en', 'ar']) {
  test('direct scent links show the bottle, copy and Delivery action without JavaScript in ' + lang, async () => {
    await withPage({ ...slowMobile, javaScriptEnabled: false }, async page => {
      for (const [index, slug] of ['abnous', 'asal', 'zahr', 'nahra'].entries()) {
        const number = String(index + 1).padStart(2, '0');
        await page.goto(new URL('/scents/' + slug + '?lang=' + lang, url).href);
        assert.equal(await page.locator('.journey').getAttribute('lang'), lang);
        assert.ok(await page.locator('.scent-heading p').isVisible());
        assert.ok(await page.locator('.scent-campaign').evaluate((img, slug) => img.naturalWidth > 0 && img.currentSrc.includes(slug + '-lead'), slug));
        const delivery = page.locator('.scent-purchase a');
        assert.ok(await delivery.isVisible());
        assert.equal(await delivery.getAttribute('href'), '/delivery?lang=' + lang + '&scent=' + number);
      }
    });
  });
}

test('the hero photograph keeps its framing when the first scroll activates motion', async () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    for (const lang of ['en', 'ar']) {
      await withPage({ viewport, reducedMotion: 'no-preference' }, async page => {
        await page.addInitScript(() => sessionStorage.setItem('nahra-intro', '1'));
        await page.goto(new URL('/?lang=' + lang, url).href);
        await page.waitForFunction(() => document.querySelector('#nahra-river')?.hasAttribute('d'));
        const image = page.locator('.hero__image');
        const framing = () => image.evaluate(img => {
          const rect = img.getBoundingClientRect();
          const frame = img.closest('.hero__media').getBoundingClientRect();
          return [rect.width, rect.height, rect.x - frame.x, rect.y - frame.y].map(Math.round);
        });
        const initial = await framing();
        await page.mouse.wheel(0, 80);
        await page.waitForFunction(() => scrollY > 0 && document.documentElement.classList.contains('lenis'));
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.deepEqual(await framing(), initial, lang + ' at ' + viewport.width);
      });
    }
  }
});

for (const lang of ['en', 'ar']) {
  for (const mode of ['disabled', 'delayed']) {
    test(`Collection and Delivery render in ${lang} with JavaScript ${mode}`, async () => {
      await withPage({ ...slowMobile, javaScriptEnabled: mode !== 'disabled', reducedMotion: 'reduce' }, async page => {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
        const slugs = ['abnous', 'asal', 'zahr', 'nahra'];
        for (const number of ['collection', '01', '02', '03', '04', '', 'invalid']) {
          let release;
          const gate = new Promise(resolve => { release = resolve; });
          const hold = async route => { await gate; await route.continue(); };
          if (mode === 'delayed') await page.route('**/assets/hydrate-*.js', hold);
          const collection = number === 'collection';
          const path = collection ? '/scents' : '/delivery';
          try {
            await page.goto(new URL(path + '?lang=' + lang + (collection || !number ? '' : '&scent=' + number), url).href, { waitUntil: 'domcontentloaded' });
            const heading = page.locator('main h1');
            assert.ok(await heading.isVisible());
            assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
            if (collection) {
              assert.deepEqual(await page.locator('.card a.link-u').evaluateAll(links => links.map(a => a.getAttribute('href'))), slugs.map(s => '/scents/' + s + '?lang=' + lang));
              const images = page.locator('.card img');
              assert.deepEqual(await images.evaluateAll(imgs => imgs.map(img => img.loading)), ['eager', 'lazy', 'lazy', 'lazy']);
              assert.equal(await images.first().getAttribute('fetchpriority'), 'high');
            } else {
              assert.equal(await page.locator('.delivery-terms h2').count(), 2);
              const slug = slugs[Number(number) - 1];
              const back = page.locator('.delivery-bottle a');
              assert.equal(await back.count(), slug ? 1 : 0);
              if (slug) assert.equal(await back.getAttribute('href'), '/scents/' + slug + '?lang=' + lang);
              assert.ok((await page.locator('.delivery-bottle img').getAttribute('src')).includes(slug ? 'scent-' + number : 'hero-collection'));
            }
            if (mode === 'delayed') {
              await heading.evaluate(el => { window.staticJourneyHeading = el; });
              release();
              await page.locator('.menu-toggle').click({ trial: true });
              // Wait for React to attach the menu handler before testing its effect.
              await page.waitForFunction(() => !window.takeNahraLanguageChoice);
              await page.locator('.menu-toggle').click();
              await page.waitForSelector('.menu-toggle[aria-expanded=true]');
              assert.ok(await heading.evaluate(el => window.staticJourneyHeading === el));
            }
          } finally {
            release();
            if (mode === 'delayed') await page.unroute('**/assets/hydrate-*.js', hold);
          }
        }
        assert.deepEqual(errors, []);
      });
    });
  }
}
