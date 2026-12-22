/**
 * What: every route at 360 px wide with the text at 200 %: no horizontal scroll and no cut text.
 * Why: older adults enlarge the text. CA4 asks for exactly this, and jsdom cannot measure layout.
 * Covers: R5 · CA4 · WCAG 1.4.4 and 1.4.10
 */
import { expect, test } from '@playwright/test';
import { applyDateChange, openDemoBar, ROUTES } from './helpers';

test.use({ viewport: { width: 360, height: 800 } });

for (const withChange of [false, true]) {
  for (const route of ROUTES) {
    test(`CA4: ${route.name}${withChange ? ' (con cambio)' : ''} fits 360 px at 200 %`, async ({ page }) => {
      if (withChange) await applyDateChange(page);
      await page.goto(route.path);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
      });

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, 'no horizontal scroll').toBeLessThanOrEqual(clientWidth);

      // Text cut by a box: an element whose content is wider than itself and hides the rest.
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('body *')]
          .filter((el) => {
            const style = getComputedStyle(el);
            const hides = ['hidden', 'clip'].includes(style.overflowX);
            // 1 px boxes are hidden on purpose for screen readers only (visually-hidden pattern).
            const isScreenReaderOnly = el.clientWidth <= 1 || !!el.closest('.visually-hidden, .skip-link');
            return hides && el.scrollWidth > el.clientWidth + 1 && !isScreenReaderOnly;
          })
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(clipped, 'no cut text').toEqual([]);
    });
  }
}

test('CA4: the open demo panel fits 360 px at 200 %', async ({ page }) => {
  await page.goto('/plan/CIR-4821');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await openDemoBar(page);
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(fits).toBe(true);
  await expect(page.getByRole('button', { name: 'Cerrar' })).toBeVisible();
});
