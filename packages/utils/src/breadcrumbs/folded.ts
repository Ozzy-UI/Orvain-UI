/**
 * The folded breadcrumb blocks: demo trails, the rows of the "…" menu, the keyboard and drag
 * models of the width edge, and the DOM watchers that fold the trail to its room and place the
 * truncation tooltip. Nothing here draws markup: the blocks' views read what these return.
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

/**
 * Where the "…" card goes inside its host: under the button, kept inside the host, growing
 * from the button's middle. Rects are screen rects; `k` is the host's scale (see `bcScaleOf`).
 */
export function bcMenuPlace(
  host: DOMRect,
  button: DOMRect,
  width: number,
  k = 1,
): { left: number; top: number; origin: number } {
  const hw = host.width / k;
  const w = Math.min(width, hw);
  const bl = (button.left - host.left) / k;
  const left = Math.max(0, Math.min(bl - 8, hw - w));
  return {
    left,
    top: (button.bottom - host.top) / k + 6,
    origin: Math.max(12, bl - left + button.width / k / 2),
  };
}

/**
 * How tall the menu's list may be so the card stays inside the block: the room under the
 * button (to the block's bottom) less the card's own chrome (head, foot, padding). The list
 * scrolls past that. `null` in a narrow block, where the card is a sheet.
 */
export function bcMenuCap(
  root: HTMLElement,
  button: DOMRect,
  panel: HTMLElement,
  list: HTMLElement,
  narrow = 560,
): number | null {
  if (root.offsetWidth <= narrow) return null;
  const k = bcScaleOf(root);
  const room = (root.getBoundingClientRect().bottom - button.bottom) / k - 6 - 12;
  const chrome = panel.offsetHeight - list.offsetHeight;
  return Math.max(120, Math.min(280, room - chrome));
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
   * A hidden, clipped list that holds every crumb at its natural width (separator included)
   * followed by one more item: the "…" button with its separator.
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
    const widths = items.slice(0, -1).map((el) => el.getBoundingClientRect().width / k);
    const hidden = bcFitFold(widths, more, nav.clientWidth);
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

/* ── the truncation tooltip ── */

/** A box in the block's own coordinates (px from its top left). */
export interface BcBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface BcTipTarget {
  text: string;
  /** The crumb element, which the tip describes while it is shown. */
  crumb?: HTMLElement;
  /** The crumb. */
  anchor: BcBox;
  /** The whole trail row (the tip clears it so a wrapped row is never covered). */
  row: BcBox;
  /** The block's width, for keeping the tip inside. */
  room: number;
}

/** Where the tip goes: above the trail, below it when there is no room, kept inside the block. */
export function bcTipPlace(
  target: BcTipTarget,
  tip: { width: number; height: number },
): { left: number; top: number; below: boolean } {
  const { anchor, row, room } = target;
  let top = Math.min(anchor.top, row.top) - tip.height - 8;
  let below = false;
  if (top < 6) {
    top = Math.max(anchor.top + anchor.height, row.top + row.height) + 8;
    below = true;
  }
  let left = anchor.left + anchor.width / 2 - tip.width / 2;
  left = Math.max(8, Math.min(left, room - tip.width - 8));
  return { left, top, below };
}

const box = (r: DOMRect, o: DOMRect, k: number): BcBox => ({
  left: (r.left - o.left) / k,
  top: (r.top - o.top) / k,
  width: r.width / k,
  height: r.height / k,
});

/**
 * Shows the full name of a truncated crumb after a delay (pointer 450ms, keyboard focus
 * 250ms) and hides it on leave, blur, press and Escape (anywhere on the page). `root` is the
 * block, whose box the tip is placed in; `nav` is where the crumbs are.
 */
export function attachCrumbTip(
  root: HTMLElement,
  nav: HTMLElement,
  show: (target: BcTipTarget) => void,
  hide: () => void,
): () => void {
  let timer = 0;
  let current: Element | null = null;
  const cancel = () => {
    clearTimeout(timer);
    current = null;
    hide();
  };
  const truncated = (cr: Element | null): cr is HTMLElement => {
    const lb = cr?.querySelector<HTMLElement>('[data-bc-lb]');
    return !!cr && !!lb && lb.scrollWidth > lb.clientWidth + 1;
  };
  const arm = (cr: HTMLElement, delay: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (!cr.isConnected) return;
      const o = root.getBoundingClientRect();
      const k = bcScaleOf(root);
      const lb = cr.querySelector<HTMLElement>('[data-bc-lb]');
      show({
        text: lb?.textContent ?? '',
        crumb: cr,
        anchor: box(cr.getBoundingClientRect(), o, k),
        row: box(nav.getBoundingClientRect(), o, k),
        room: o.width / k,
      });
    }, delay);
  };
  const crumbOf = (t: EventTarget | null) =>
    (t as Element | null)?.closest?.('[data-bc-cr]') ?? null;
  const over = (e: PointerEvent) => {
    const cr = crumbOf(e.target);
    if (cr === current) return;
    cancel();
    if (cr && truncated(cr)) {
      current = cr;
      arm(cr, 450);
    }
  };
  const focus = (e: FocusEvent) => {
    const cr = crumbOf(e.target);
    if (cr && truncated(cr) && (e.target as HTMLElement).matches(':focus-visible')) {
      current = cr;
      arm(cr, 250);
    }
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') cancel();
  };
  nav.addEventListener('pointerover', over);
  nav.addEventListener('pointerleave', cancel);
  nav.addEventListener('pointerdown', cancel, true);
  nav.addEventListener('focusin', focus);
  nav.addEventListener('focusout', cancel);
  document.addEventListener('keydown', key, true);
  return () => {
    clearTimeout(timer);
    nav.removeEventListener('pointerover', over);
    nav.removeEventListener('pointerleave', cancel);
    nav.removeEventListener('pointerdown', cancel, true);
    nav.removeEventListener('focusin', focus);
    nav.removeEventListener('focusout', cancel);
    document.removeEventListener('keydown', key, true);
  };
}
