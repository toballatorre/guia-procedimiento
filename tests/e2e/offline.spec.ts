/**
 * What: the installable, offline app: the manifest has what a phone needs, and after the first
 *       visit the guide opens and works with no network (reload, another route, marking a step).
 * Why: a waiting room or a basement often has no signal; the plan must still be there. This can
 *      only be checked in a real browser with a real service worker.
 * Covers: phase 6 of the implementation plan · R8 (data inside the app, no server)
 */
import { expect, test } from '@playwright/test';

test('the manifest has a name, colors and 192 and 512 px icons', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest).toMatchObject({ name: 'Prepara tu procedimiento', lang: 'es-CL', display: 'standalone', theme_color: '#0b57d0' });
  const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes);
  expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
  expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === 'maskable')).toBe(true);
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok()).toBe(true);
});

test('after the first visit, the guide opens without internet', async ({ page, context }) => {
  await page.goto('/plan/CIR-4821');
  // The notice appears once everything is precached.
  await expect(page.getByText('Puedes usar la guía sin internet.')).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Tu siguiente paso' })).toBeVisible();

  // Another route that was never opened online also works (navigation fallback).
  await page.goto('/enfermeria');
  await expect(page.locator('tbody tr')).toHaveCount(3);

  await page.goto('/plan/CIR-4821/todo');
  await page.getByRole('checkbox', { name: 'Llegar al centro' }).check();
  await expect(page.getByRole('progressbar', { name: 'Llevas 1 de 7 pasos' })).toBeVisible();
  await context.setOffline(false);
});
