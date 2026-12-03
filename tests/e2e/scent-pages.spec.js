import { test, expect } from '@playwright/test';
import { SCENTS, scentPath } from '../../src/lib/scents.js';

for (const lang of ['en', 'ar']) {
  for (const scent of SCENTS) {
    test(`${scent.name} shows its details and matching label in ${lang}`, async ({ page }) => {
      const ar = lang === 'ar';
      await page.goto(scentPath(scent) + '?lang=' + lang);
      await expect(page.locator('html')).toHaveAttribute('dir', ar ? 'rtl' : 'ltr');
      const heading = page.locator('.scent-heading');
      await expect(heading.getByRole('heading', { level: 1 })).toContainText(ar ? scent.ar : scent.name);
      await expect(heading.locator('.scent-purchase')).toContainText(ar ? '٥٠ مل · أو دو بارفان · ٦٥٠ ج.م' : '50 ml · Eau de parfum · 650 EGP');
      await expect(heading.locator('.scent-purchase')).toHaveCSS('padding-inline-start', '0px');
      await expect(heading.getByRole('link', { name: ar ? /التوصيل والدفع/ : /Delivery & payment/ }))
        .toHaveAttribute('href', `/delivery?lang=${lang}&scent=${scent.num}`);

      const campaign = page.locator('.scent-campaign');
      const detail = page.locator('.scent-label-frame img');
      await expect.poll(() => campaign.evaluate(img => img.naturalWidth > 0)).toBe(true);
      await expect(campaign).toHaveAttribute('src', `/assets/gallery/${scent.slug}-lead-960.webp`);
      await detail.scrollIntoViewIfNeeded();
      await expect.poll(() => detail.evaluate((img, slug) =>
        img.naturalWidth > 0 && img.currentSrc.includes(`/${slug}-studio-`), scent.slug)).toBe(true);
    });
  }
}
