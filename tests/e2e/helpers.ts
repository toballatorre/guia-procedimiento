import type { Page } from '@playwright/test';

/** The five routes of the wireframes, with the demo patient PAC-061. */
export const ROUTES = [
  { name: 'ingreso', path: '/' },
  { name: 'inicio', path: '/plan/CIR-4821' },
  { name: 'plan completo', path: '/plan/CIR-4821/todo' },
  { name: 'acompañante', path: '/plan/CIR-4821/acompanante' },
  { name: 'enfermería', path: '/enfermeria' },
] as const;

/** Applies the simulated date change for a patient before the page loads (same key the app uses). */
export async function applyDateChange(page: Page, code = 'CIR-4821') {
  await page.addInitScript((key) => window.localStorage.setItem(key, 'true'), `scheduleChange:${code}`);
}

/** Opens the demo panel with the floating «Demo» button. */
export async function openDemoBar(page: Page) {
  await page.getByRole('button', { name: /^Demo/ }).click();
}
