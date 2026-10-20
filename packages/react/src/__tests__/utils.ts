import type { AxeResults } from 'axe-core';
import { configureAxe } from 'vitest-axe';

/**
 * axe-core smoke check. jsdom has no layout or computed colours, so the rules
 * that need them are off (colour contrast is audited in the Storybook QA rounds);
 * `region` is off because a unit test renders a fragment, not a page.
 */
export const axe: (html: Element | string) => Promise<AxeResults> = configureAxe({
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
  },
});

/**
 * Returns a CSS-module class name and fails loudly when the key is missing from
 * the stylesheet (tests run with real CSS modules), so a class-key typo or a
 * React/Vue mismatch can't silently pass a `toHaveClass` assertion.
 */
export function cls(styles: Record<string, string | undefined>, key: string): string {
  const name = styles[key];
  if (!name) throw new Error(`CSS module has no class "${key}"`);
  return name;
}

/**
 * Gives a jsdom element (no layout) a fixed scroll width and viewport width.
 * Returns `scrollTo(left)`, which sets scrollLeft and fires `scroll`.
 */
export function fakeScroller(el: HTMLElement, size: { scrollWidth: number; clientWidth: number }) {
  let left = 0;
  Object.defineProperties(el, {
    scrollWidth: { configurable: true, get: () => size.scrollWidth },
    clientWidth: { configurable: true, get: () => size.clientWidth },
    scrollLeft: { configurable: true, get: () => left, set: (v: number) => { left = v; } },
  });
  return (to: number) => {
    left = to;
    el.dispatchEvent(new Event('scroll'));
  };
}
