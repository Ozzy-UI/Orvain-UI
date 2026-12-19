/**
 * The folded breadcrumb blocks: demo trails, the rows of the "…" menu, the keyboard and drag
 * models of the width edge, and the DOM watcher that folds the trail to its room. Nothing here
 * draws markup: the blocks' views read what these return.
 */
import { bcFitFold, type BcCrumb } from './index';

/** A crumb of a folded trail: the line under its name is what the "…" menu shows ("64 pages"). */
export interface BcFoldedCrumb extends BcCrumb {
  meta?: string;
}

/** A trail of the documentation: Home, Docs, Components, Navigation, Breadcrumbs, the page. */
export const BC_FOLDED_DOCS: readonly BcFoldedCrumb[] = [
  { id: 'home', label: 'Home', home: true, meta: 'orvain.dev', href: '#home' },
  { id: 'docs', label: 'Docs', meta: '214 pages', href: '#docs' },
  { id: 'components', label: 'Components', meta: '64 pages', href: '#components' },
  { id: 'navigation', label: 'Navigation', meta: '6 pages', href: '#navigation' },
  { id: 'breadcrumbs', label: 'Breadcrumbs', meta: '4 sections', href: '#breadcrumbs' },
  { id: 'keyboard', label: 'Keyboard and screen readers' },
];

/** A trail of a marketing workspace, for the trail under a page title. */
export const BC_FOLDED_ACME: readonly BcFoldedCrumb[] = [
  { id: 'acme', label: 'Acme', home: true, meta: 'Workspace', href: '#acme' },
  { id: 'growth', label: 'Growth', meta: '14 projects', href: '#growth' },
  { id: 'campaigns', label: 'Campaigns', meta: '32 campaigns', href: '#campaigns' },
  { id: 'spring', label: 'Spring launch', meta: '9 pages', href: '#spring-launch' },
  { id: 'landing', label: 'Landing pages', meta: '6 pages', href: '#landing-pages' },
  { id: 'pricing', label: 'Pricing page test' },
];

/** A trail of a design workspace, for the document toolbar. */
export const BC_FOLDED_SPEC: readonly BcFoldedCrumb[] = [
  { id: 'orvain', label: 'Orvain', home: true, meta: 'Workspace', href: '#orvain' },
  { id: 'design', label: 'Design', meta: '38 files', href: '#design' },
  { id: 'roadmap', label: 'Q4 roadmap', meta: '12 files', href: '#q4-roadmap' },
  { id: 'specs', label: 'Specs', meta: '9 files', href: '#specs' },
  { id: 'nav', label: 'Navigation', meta: '4 files', href: '#navigation' },
  { id: 'spec', label: 'Breadcrumb spec' },
];

/** The same trails with long names, to see the fold and the truncation at work. */
export const BC_FOLDED_DOCS_LONG: readonly BcFoldedCrumb[] = [
  { id: 'home', label: 'Home', home: true, meta: 'orvain.dev', href: '#home' },
  { id: 'docs', label: 'Documentation', meta: '214 pages', href: '#docs' },
  {
    id: 'components',
    label: 'Components and patterns library',
    meta: '64 pages',
    href: '#components',
  },
  { id: 'navigation', label: 'Navigation and wayfinding', meta: '6 pages', href: '#navigation' },
  {
    id: 'breadcrumbs',
    label: 'Breadcrumbs, trails and location indicators',
    meta: '4 sections',
    href: '#breadcrumbs',
  },
  { id: 'keyboard', label: 'Keyboard support and screen reader announcements' },
];

/** What the header under the title says about the page (the demo's English). */
export const BC_FOLDED_TITLE_DEMO = {
  status: 'Running',
  meta: 'Day 9 of 14 · 48,210 visitors',
} as const;

/** The people shown in the document toolbar. */
export const BC_FOLDED_PEOPLE: readonly { id: string; name: string; initials: string }[] = [
  { id: 'lr', name: 'Lena Ruiz', initials: 'LR' },
  { id: 'tk', name: 'Tomas Kovac', initials: 'TK' },
  { id: 'ms', name: 'Mira Shah', initials: 'MS' },
];

/** One row of the "…" menu: the crumb, its place in the trail and how deep it sits in the tree. */
export interface BcFoldRow {
  crumb: BcFoldedCrumb;
  index: number;
  /** 0 for the root; each crumb is one level below the one before it. */
  depth: number;
}

/**
 * The rows of the menu a fold opens: the root and every folded crumb, as a small tree
 * (the crumbs after "…" are already on screen). `hidden` is the number of folded crumbs.
 */
export function bcFoldRows(trail: readonly BcFoldedCrumb[], hidden: number): BcFoldRow[] {
  const rows: BcFoldRow[] = [];
  for (let i = 0; i <= hidden && i < trail.length; i++) {
    const crumb = trail[i];
    if (crumb) rows.push({ crumb, index: i, depth: i });
  }
  return rows;
}

/* ── the width edge (a window splitter, WAI-ARIA APG) ── */

/** The narrowest the demo edge goes, as a percentage of the block's room. */
export const BC_WIDTH_MIN = 30;
/** The widest. */
export const BC_WIDTH_MAX = 100;
/** One arrow key moves the edge by this many percent. */
const BC_WIDTH_STEP = 5;

/** Keeps a width inside the edge's range. */
export function bcWidthClamp(pct: number): number {
  return Math.max(BC_WIDTH_MIN, Math.min(BC_WIDTH_MAX, pct));
}

/** The width after a key on the edge, or `null` when the key does nothing. */
export function bcWidthKey(pct: number, key: string): number | null {
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      return bcWidthClamp(pct - BC_WIDTH_STEP);
    case 'ArrowRight':
    case 'ArrowUp':
      return bcWidthClamp(pct + BC_WIDTH_STEP);
    case 'Home':
      return BC_WIDTH_MIN;
    case 'End':
      return BC_WIDTH_MAX;
    default:
      return null;
  }
}

/**
 * The width while the edge is dragged. The card stays centred, so the edge moves twice as
 * far as the pointer: `startPx` is the card's width when the drag began (at `startPct`).
 */
export function bcWidthDrag(startPct: number, startPx: number, dx: number): number {
  const full = startPx / (startPct / 100);
  return bcWidthClamp(((startPx + dx * 2) / full) * 100);
}

/** The scale an ancestor's transform draws an element at (1 when none): screen px per layout px. */
export function bcScaleOf(el: HTMLElement): number {
  const w = el.offsetWidth;
  return w > 0 ? el.getBoundingClientRect().width / w || 1 : 1;
}

/* ── folding the trail to its room ── */

export interface BcFitFoldOptions {
  /** The trail's landmark: its width is the room. */
  nav: HTMLElement;
  /**
   * A hidden, clipped list that holds every crumb at its natural width (separator and menu
   * chevron included), then any extra items the trail always draws (marked `data-fit-extra`:
   * their width is taken off the room), then one more item: the "…" button with its separator.
   */
  measure: HTMLElement;
  /** Called with how many crumbs fold (0 when all fit). */
  onFit: (hidden: number) => void;
}

export interface BcFitFoldApi {
  /** Measure again (the trail or its text changed). */
  refresh: () => void;
  destroy: () => void;
}

/** The characters of the current page's label that always stay (the trail folds before it gets less). */
const MIN_CURRENT_CH = 12;

/**
 * The least width the current page keeps: 12 characters of its label (measured with a probe in the
 * crumb's own font) plus what it carries around the label (separator, padding, lead). 0 when the
 * crumb has no label to measure.
 */
function minCurrentWidth(item: HTMLElement, k: number): number {
  const crumb = item.lastElementChild as HTMLElement | null;
  const label = crumb && (Array.from(crumb.children).filter((el) => el.tagName === 'SPAN').pop() as HTMLElement | undefined);
  if (!crumb || !label) return 0;
  const probe = document.createElement('span');
  probe.style.cssText = `position:absolute;visibility:hidden;inline-size:${MIN_CURRENT_CH}ch;`;
  crumb.appendChild(probe);
  const chars = probe.getBoundingClientRect().width / k;
  probe.remove();
  const chrome = (item.getBoundingClientRect().width - label.getBoundingClientRect().width) / k;
  return chars + chrome;
}

/** Measures the hidden list against the room and reports the fold; again whenever either resizes. */
export function attachFitFold({ nav, measure, onFit }: BcFitFoldOptions): BcFitFoldApi {
  let raf = 0;
  let last = -1;
  let dead = false;
  const run = () => {
    raf = 0;
    if (dead) return;
    const items = Array.from(measure.children) as HTMLElement[];
    if (items.length < 3) return;
    const k = bcScaleOf(nav);
    const more = items[items.length - 1]!.getBoundingClientRect().width / k;
    const crumbs = items.slice(0, -1);
    // Extras the trail always draws (data-fit-extra: a last item after the current page) take room too.
    const extra = crumbs
      .filter((el) => el.hasAttribute('data-fit-extra'))
      .reduce((sum, el) => sum + el.getBoundingClientRect().width / k, 0);
    const widths = crumbs
      .filter((el) => !el.hasAttribute('data-fit-extra'))
      .map((el) => el.getBoundingClientRect().width / k);
    const current = crumbs.filter((el) => !el.hasAttribute('data-fit-extra')).pop();
    const hidden = bcFitFold(widths, more, nav.clientWidth - extra, current ? minCurrentWidth(current, k) : 0);
    if (hidden !== last) {
      last = hidden;
      onFit(hidden);
    }
  };
  const schedule = () => {
    if (raf || dead) return;
    raf = requestAnimationFrame(run);
  };
  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(schedule);
    ro.observe(nav);
    ro.observe(measure);
  }
  run();
  return {
    refresh: () => {
      last = -1;
      run();
    },
    destroy: () => {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      ro?.disconnect();
    },
  };
}
