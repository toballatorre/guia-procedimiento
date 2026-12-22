/**
 * What: using the app with the keyboard only: skip link, Tab to a checkbox, Space to mark,
 *       the visible focus ring, and the «Ya lo hice» dialog with Enter and Escape.
 * Why: CA5. Many older adults and screen reader users do not use a mouse; a lost or invisible
 *      focus makes the app unusable for them.
 * Covers: R6 · CA5 · HU3 · WCAG 2.1.1, 2.4.1, 2.4.7 · decision 4 of the implementation plan
 */
import { expect, test, type Page } from '@playwright/test';

test.skip(({ isMobile }) => isMobile, 'Keyboard navigation is checked on desktop.');

/** Presses Tab until the element is focused (at most 40 times). */
async function tabTo(page: Page, name: string, role: 'checkbox' | 'button' | 'link') {
  const target = page.getByRole(role, { name, exact: true });
  await expect(target).toBeVisible();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return target;
  }
  throw new Error(`Could not reach «${name}» with Tab.`);
}

async function hasVisibleFocus(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) return false;
    const style = getComputedStyle(el);
    return el.matches(':focus-visible') && style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
  });
}

test('CA5: the first Tab shows «Saltar al contenido»', async ({ page }) => {
  await page.goto('/plan/CIR-4821/todo');
  // Wait for the app to render before the first key press.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  expect(await hasVisibleFocus(page)).toBe(true);
});

test('CA5: Tab reaches a step and Space marks it, with a visible focus', async ({ page }) => {
  await page.goto('/plan/CIR-4821/todo');
  const checkbox = await tabTo(page, 'Llegar al centro', 'checkbox');
  expect(await hasVisibleFocus(page)).toBe(true);
  await page.keyboard.press('Space');
  await expect(checkbox).toBeChecked();
  await expect(page.getByRole('progressbar', { name: 'Llevas 1 de 7 pasos' })).toBeVisible();
});

test('CA5: «Ya lo hice» opens the dialog with focus on «Confirmar»; Escape undoes', async ({ page }) => {
  await page.goto('/plan/CIR-4821');
  await tabTo(page, 'Ya lo hice', 'button');
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Confirmar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('progressbar', { name: 'Llevas 0 de 7 pasos' })).toBeVisible();
});

test('CA5: the code can be typed and sent with Enter', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Código de tu cirugía').focus();
  await page.keyboard.type('cir-4821');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Tu siguiente paso' })).toBeFocused();
});
