/**
 * Pure helpers of the breadcrumb blocks: the trail model, the fold rules (a fixed
 * "past five" fold and a fit-to-width fold), and the demo trails. No DOM, no markup.
 */

/** The drawn mark between two crumbs (every mark sits in one 16px slot). */
export type BcMark = 'chevron' | 'arrow' | 'slash' | 'dot' | 'colon' | 'head' | 'rule';

/** One crumb. The last one of a trail is the current page. */
export interface BcCrumb {
  id: string;
  label: string;
  /** Where the crumb goes; the demo trails use in-page anchors. */
  href?: string;
  /** The home crumb: a house, and on a phone only the house. */
  home?: boolean;
}

/** A page offered by a crumb's menu (a sibling of that crumb). */
export interface BcPage {
  id: string;
  label: string;
  /** A short line after the name ("Updated 2 hours ago"). */
  meta?: string;
}

/** The fold of the refined trails: how many crumbs and which are shown. */
export interface BcFold {
  /** Indices into the trail; `-1` stands for the "…" button. */
  visible: number[];
  /** How many crumbs "…" stands for. */
  hidden: number;
}

/** From this many crumbs on, the refined trail folds its middle behind "…". */
const BC_FOLD_FROM = 6;

/**
 * The refined trails keep the root and the last three crumbs and fold the rest
 * behind "…" until it is pressed (then every crumb shows).
 */
export function bcRefinedFold(count: number, open: boolean): BcFold {
  if (count < BC_FOLD_FROM || open) {
    return { visible: Array.from({ length: count }, (_, i) => i), hidden: 0 };
  }
  return { visible: [0, -1, count - 3, count - 2, count - 1], hidden: count - 4 };
}

/**
 * The fit fold: show as many crumbs as fit on one line and fold the rest, oldest
 * first, behind "…". The root and the current page always stay. `widths` is the
 * natural width of each crumb (separator included), `more` the width of "…" with its
 * separator, `avail` the room. Returns the number of folded crumbs (0 when all fit).
 *
 * `minCurrent` is the least width the current page keeps (about 12 characters of its
 * label, with its separator and padding): crumbs fold before the page gets less than that,
 * so it never squeezes into an empty pill. It reserves `max(natural, minCurrent)`.
 *
 * Folding a single crumb saves nothing ("… " is about as wide as a short crumb), so it
 * never happens: when one would fold, all crumbs show if they fit with the current page at
 * its minimum, otherwise two fold.
 */
export function bcFitFold(
  widths: readonly number[],
  more: number,
  avail: number,
  minCurrent = 0,
): number {
  const n = widths.length;
  if (n <= 2) return 0;
  const total = widths.reduce((a, b) => a + b, 0);
  if (total <= avail) return 0;
  const first = widths[0] ?? 0;
  const cur = widths[n - 1] ?? 0;
  let used = first + more + Math.max(cur, minCurrent);
  let keep = 0; // crumbs kept after the "…", counting back from the one before the current page
  for (let i = n - 2; i >= 1; i--) {
    const w = widths[i] ?? 0;
    if (used + w > avail) break;
    used += w;
    keep += 1;
  }
  const hidden = Math.max(1, n - 2 - keep);
  if (hidden !== 1) return hidden;
  // One crumb is never worth a "…": show it when everything fits with the current page at its
  // minimum, else fold the next one too (a trail of three has no next one: show it).
  const floor = minCurrent > 0 ? Math.min(cur, minCurrent) : cur;
  if (n <= 3 || total - cur + floor <= avail) return 0;
  return 2;
}

/** The crumbs a fit fold shows, with `-1` for "…" (hidden = folded count, oldest first). */
export function bcFoldedIndices(count: number, hidden: number): number[] {
  if (hidden <= 0) return Array.from({ length: count }, (_, i) => i);
  const rest: number[] = [];
  for (let i = 1 + hidden; i < count; i++) rest.push(i);
  return [0, -1, ...rest];
}

/** Cuts a trail at crumb `i` (a click on a crumb "goes" there). */
export function bcGoTo<T>(trail: readonly T[], i: number): T[] {
  return trail.slice(0, i + 1);
}

/** The demo trail of the refined blocks. */
export const BC_DEMO_TRAIL: readonly BcCrumb[] = [
  { id: 'home', label: 'Home', home: true, href: '#home' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'y2025', label: '2025', href: '#2025' },
  { id: 'marketing', label: 'Marketing', href: '#marketing' },
  { id: 'q3', label: 'Q3 launch', href: '#q3-launch' },
  { id: 'redesign', label: 'Website redesign' },
];

/** The pages under "Q3 launch": what the current crumb's menu lists. */
export const BC_DEMO_PAGES: readonly BcPage[] = [
  { id: 'redesign', label: 'Website redesign', meta: 'Updated 2 hours ago' },
  { id: 'emails', label: 'Launch email series', meta: 'Updated yesterday' },
  { id: 'social', label: 'Paid social', meta: 'Updated 3 Nov' },
  { id: 'press', label: 'Press kit', meta: 'Updated 28 Oct' },
  { id: 'webinar', label: 'Partner webinar', meta: 'Draft' },
];

export * from './glide';
