// @vitest-environment node
/**
 * What: WCAG 2.1 AA contrast for every color pair the UI uses (4.5:1 text, 3:1 borders and focus).
 * Why: reads the real values from tokens.css, so changing a color that breaks contrast fails here
 *      instead of being discovered by axe (or a person with low vision) later. One test function runs
 *      once per pair (21 pairs) plus one check that the tokens were read: that is why it counts 22 cases.
 * Covers: R6 · CA6 · decision T19
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Read from disk: Vitest's CSS pipeline does not expose ?raw for .css files.
const tokensCss = readFileSync(resolve(import.meta.dirname, '../../src/styles/tokens.css'), 'utf8');

function readTokens(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const match of css.matchAll(/--(color-[\w-]+):\s*(#[0-9a-f]{6})/gi)) {
    tokens.set(match[1], match[2]);
  }
  return tokens;
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const tokens = readTokens(tokensCss);
const TEXT = 4.5; // WCAG 1.4.3, normal text
const NON_TEXT = 3; // WCAG 1.4.11, boundaries, icons and focus ring

const pairs: Array<[foreground: string, background: string, minimum: number]> = [
  // Body and secondary text
  ['color-on-surface', 'color-background', TEXT],
  ['color-on-surface', 'color-surface', TEXT],
  ['color-on-surface', 'color-surface-container', TEXT],
  ['color-on-surface-variant', 'color-background', TEXT],
  ['color-on-surface-variant', 'color-surface', TEXT],
  ['color-on-surface-variant', 'color-surface-container', TEXT],
  // Primary: links, text buttons, filled buttons
  ['color-primary', 'color-surface', TEXT],
  ['color-primary', 'color-background', TEXT],
  ['color-primary', 'color-surface-container', TEXT],
  ['color-on-primary', 'color-primary', TEXT],
  ['color-on-primary-container', 'color-primary-container', TEXT],
  // Status text on surfaces and in containers
  ['color-success', 'color-surface', TEXT],
  ['color-warning', 'color-surface', TEXT],
  ['color-error', 'color-surface', TEXT],
  ['color-on-success-container', 'color-success-container', TEXT],
  ['color-on-warning-container', 'color-warning-container', TEXT],
  ['color-on-error-container', 'color-error-container', TEXT],
  // Component boundaries and focus ring
  ['color-outline', 'color-surface', NON_TEXT],
  ['color-outline', 'color-background', NON_TEXT],
  ['color-outline', 'color-surface-container', NON_TEXT],
  ['color-primary', 'color-primary-container', NON_TEXT],
];

describe('color contrast (WCAG 2.1 AA)', () => {
  it('reads the tokens from tokens.css', () => {
    expect(tokens.size).toBeGreaterThan(15);
  });

  it.each(pairs)('%s on %s ≥ %s:1', (foreground, background, minimum) => {
    const fg = tokens.get(foreground);
    const bg = tokens.get(background);
    expect(fg, `missing token --${foreground}`).toBeDefined();
    expect(bg, `missing token --${background}`).toBeDefined();
    expect(contrast(fg!, bg!)).toBeGreaterThanOrEqual(minimum);
  });
});
