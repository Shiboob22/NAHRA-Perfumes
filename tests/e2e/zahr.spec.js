import { test, expect } from '@playwright/test';

for (const lang of ['en', 'ar']) {
  test(`ZAHR puts its scent, size, price and delivery action before the photograph in ${lang}`, async ({ page }) => {
    const ar = lang === 'ar';
    await page.goto('/scents/zahr?lang=' + lang);
    await expect(page.locator('html')).toHaveAttribute('dir', ar ? 'rtl' : 'ltr');
    const heading = page.locator('.scent-heading');
    await expect(heading.getByRole('heading', { level: 1 })).toContainText(ar ? 'زهر' : 'ZAHR');
    await expect(heading.locator('.scent-purchase')).toContainText(ar ? '٥٠ مل · أو دو بارفان · ٦٥٠ ج.م' : '50 ml · Eau de parfum · 650 EGP');
    await expect(heading.getByRole('link', { name: ar ? /التوصيل والدفع/ : /Delivery & payment/ })).toHaveAttribute('href', '/delivery?lang=' + lang + '&scent=03');

    const detail = page.locator('.scent-label-frame img');
    await detail.scrollIntoViewIfNeeded();
    await expect.poll(() => detail.evaluate(img => img.naturalWidth > 0 && img.currentSrc.includes('/zahr-studio-'))).toBe(true);
  });
}
