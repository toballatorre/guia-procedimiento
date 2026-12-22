/**
 * What: applying the simulated date change from the demo bar and reading «Antes» and «Ahora».
 * Why: CA3 is the hardest rule to see by hand; this is the exact path an evaluator follows.
 * Covers: R3 · CA3 · HU5 · decision 3 of the implementation plan
 */
import { expect, test } from '@playwright/test';
import { openDemoBar } from './helpers';

test('CA3: the change shows «Antes» and «Ahora» for the last meal and the arrival', async ({ page }) => {
  await page.goto('/plan/CIR-4821/todo');
  await openDemoBar(page);
  await page.getByRole('button', { name: 'Aplicar cambio de fecha' }).click();

  await expect(page.getByRole('region', { name: 'Tu cirugía cambió de fecha' })).toContainText(
    'Ahora es el miércoles 13 de enero a las 10:00.',
  );
  const lastMeal = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Última comida' }) });
  await expect(lastMeal).toContainText('desde las 00:30 del martes 12 de enero');
  await expect(lastMeal).toContainText('desde las 02:00 del miércoles 13 de enero');
  const arrival = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Llegar al centro' }) });
  await expect(arrival).toContainText('a las 06:30 del martes 12 de enero');
  await expect(arrival).toContainText('a las 08:00 del miércoles 13 de enero');
});

test('CA3: the notice stays after reloading, and can be reverted', async ({ page }) => {
  await page.goto('/plan/CIR-4821');
  await openDemoBar(page);
  await page.getByRole('button', { name: 'Aplicar cambio de fecha' }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Tu cirugía cambió de fecha' })).toBeVisible();

  await openDemoBar(page);
  await page.getByRole('button', { name: 'Volver a la fecha original' }).click();
  await expect(page.getByRole('region', { name: 'Tu cirugía cambió de fecha' })).toHaveCount(0);
});
