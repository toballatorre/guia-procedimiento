/**
 * What: an automatic accessibility review (axe) of the five routes, with and without the date change,
 *       with the demo bar open, plus the demo bar alone and the «Ya lo hice» dialog.
 * Why: CA6 asks for no critical or serious errors. axe catches what is easy to miss by eye:
 *      missing labels, contrast, roles and duplicated ids.
 * Covers: R5, R6 · CA6 · WCAG 2.2 A and AA
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { applyDateChange, ROUTES } from './helpers';

for (const withChange of [false, true]) {
  for (const route of ROUTES) {
    test(`CA6: ${route.name}${withChange ? ' (con cambio)' : ''} has no critical or serious errors`, async ({ page }) => {
      if (withChange) await applyDateChange(page);
      await page.goto(route.path);
      await page.evaluate(() => document.querySelector('details.demo-bar')?.setAttribute('open', ''));

      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = results.violations
        .filter((v) => v.impact === 'critical' || v.impact === 'serious')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect(serious).toEqual([]);
    });
  }
}

// The demo bar used to be sticky and covered «Ya lo hice» on phones (target-size). It now sits at
// the end of the page; this checks its own controls once more, in isolation.
test('CA6: the open demo bar has no critical or serious errors', async ({ page }) => {
  await page.goto('/plan/CIR-4821');
  await page.getByText(/^Demo · /).click();
  const results = await new AxeBuilder({ page }).include('.demo-bar').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious').map((v) => v.id)).toEqual([]);
});

test('CA6: the «Ya lo hice» dialog has no critical or serious errors', async ({ page }) => {
  await page.goto('/plan/CIR-4821');
  await page.getByRole('button', { name: 'Ya lo hice' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious').map((v) => v.id)).toEqual([]);
});
