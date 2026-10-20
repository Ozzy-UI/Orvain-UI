/**
 * Figma "Responsive Tokens" breakpoints for JS (matchMedia, resize logic).
 * Same values as `breakpoint.*` in `@orvain/tokens` (src/breakpoints.json):
 * mobile 320–767, tablet 768–1023, desktop ≥ 1024. CSS Modules use literal
 * media queries with a token comment instead (see docs/responsive.md).
 */
export const BREAKPOINTS = {
  mobile: { min: 320, max: 767 } /* breakpoint.mobile.min / .max */,
  tablet: { min: 768, max: 1023 } /* breakpoint.tablet.min / .max */,
  desktop: { min: 1024, max: 3200 } /* breakpoint.desktop.min / .max */,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/** Media query strings matching the CSS convention (mobile-first). */
export const MEDIA = {
  /** below tablet: 0–767 */
  mobile: `(max-width: ${BREAKPOINTS.mobile.max}px)`,
  /** tablet only: 768–1023 */
  tablet: `(min-width: ${BREAKPOINTS.tablet.min}px) and (max-width: ${BREAKPOINTS.tablet.max}px)`,
  /** tablet and up: ≥ 768 */
  tabletUp: `(min-width: ${BREAKPOINTS.tablet.min}px)`,
  /** below desktop: 0–1023 */
  belowDesktop: `(max-width: ${BREAKPOINTS.tablet.max}px)`,
  /** desktop: ≥ 1024 */
  desktop: `(min-width: ${BREAKPOINTS.desktop.min}px)`,
} as const;

/** Which Figma breakpoint a viewport width falls in. */
export function breakpointFor(width: number): Breakpoint {
  if (width >= BREAKPOINTS.desktop.min) return 'desktop';
  if (width >= BREAKPOINTS.tablet.min) return 'tablet';
  return 'mobile';
}
