import { version } from 'react';

/**
 * Props that make an element inert (`on`) or leave it alone. Spread them on
 * the element: `<div {...inertProps(!open)}>`.
 *
 * React 19 knows `inert` and takes a boolean (it drops the attribute for a
 * string, even `''`). React 18 does not know it and passes it through as an
 * attribute, so it needs the empty string. Off is the prop left out, on both.
 */
export function inertProps(on: boolean, reactVersion: string = version): Record<string, unknown> {
  if (!on) return {};
  return Number.parseInt(reactVersion, 10) >= 19 ? { inert: true } : { inert: '' };
}
