/**
 * What: the nurse list at the reference time, opened with ?ahora= and with the demo bar.
 * Why: CA7 is the R7 result the evaluators check; it must hold in the real build and on a phone,
 *      where the table turns into cards.
 * Covers: R7 · CA7 · HU6 · decisions T2, T12
 */
import { expect, test } from '@playwright/test';
import { openDemoBar } from './helpers';

const EXPECTED = ['PAC-067', 'PAC-070', 'PAC-063'];

test('CA7: /enfermeria?ahora=2027-01-11T09:00 lists PAC-067, PAC-070 and PAC-063', async ({ page }) => {
  await page.goto('/enfermeria?ahora=2027-01-11T09:00');
  await expect(page.getByText('Revisado a las 09:00 del lunes 11 de enero')).toBeVisible();
  const firstCells = page.locator('tbody tr td:first-child');
  await expect(firstCells).toHaveText(EXPECTED.map((id) => new RegExp(id)));
  await expect(page.getByText('PAC-066')).toHaveCount(0);
});

test('CA7: moving the clock with the demo bar empties the list', async ({ page }) => {
  await page.goto('/enfermeria');
  await expect(page.locator('tbody tr')).toHaveCount(3);
  await openDemoBar(page);
  await page.getByLabel('Otra hora').fill('2027-01-20T09:00');
  await page.getByLabel('Otra hora').press('Enter');
  await expect(page.getByText('Nadie necesita ayuda por ahora.')).toBeVisible();
});
