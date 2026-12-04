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

/**
 * Finds elements by role and `aria-description`. Controls named by their visible
 * words carry their full sentence there ("Switch to Northwind, 3 unread"); the
 * DOM testing library does not read aria-description yet, so tests look it up.
 */
export function allByDescription(root: Document | Element, role: string, description: string | RegExp): HTMLElement[] {
  const matches = (v: string) => (typeof description === 'string' ? v === description : description.test(v));
  const roleOf = (el: Element) => el.getAttribute('role') ?? IMPLICIT_ROLE[el.tagName.toLowerCase()] ?? '';
  return [...root.querySelectorAll<HTMLElement>('[aria-description]')].filter(
    (el) => roleOf(el) === role && matches(el.getAttribute('aria-description') ?? ''),
  );
}

export function byDescription(root: Document | Element, role: string, description: string | RegExp): HTMLElement {
  const hits = allByDescription(root, role, description);
  if (hits.length !== 1) throw new Error(`expected one ${role} described as ${String(description)}, found ${hits.length}`);
  return hits[0]!;
}

const IMPLICIT_ROLE: Record<string, string> = { button: 'button', a: 'link', li: 'listitem', article: 'article' };
