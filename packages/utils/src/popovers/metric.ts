/**
 * State and maths of the Metric popover blocks: the demo KPIs (a headline value,
 * what it is "of", a region, thirteen weeks of history, four quarters), the pace
 * a quarter should be at today, the scrubber's points and keyboard, the hover
 * intent timing and the placement of a card inside its stage. Framework-free and
 * markup-free; the views live in the React and Vue packages.
 */
import { computeFloatingLayout, type FloatingSide } from '../floating';
import { FILTER_MONTHS } from '../filters';

/* ── the data ───────────────────────────────────────────────────────────── */

export interface MetricQuarter {
  /** "Q1". */
  q: string;
  /** Percent of target the quarter closed (or has reached). */
  value: number;
  /** The amount reached and the target, formatted ("£1,153k", "£1,107k"). */
  of: readonly [string, string];
  /** The running quarter. */
  now?: boolean;
}

export interface MetricKpi {
  key: string;
  name: string;
  /** Percent of target reached so far. */
  value: number;
  of: readonly [string, string];
  region: string;
  /** Percent of target a quarter on schedule would be at today. */
  pace: number;
  /** Thirteen weekly values, oldest first; the last is this week. */
  history: readonly number[];
  quarters: readonly MetricQuarter[];
}

const METRIC_WEEKS = 13;
export const METRIC_LAST_WEEK = METRIC_WEEKS - 1;
/** The Monday of this week in the demo: 2 Nov 2026. */
const THIS_WEEK = new Date(2026, 10, 2);

export function metricKpis(long = false): MetricKpi[] {
  return [
    {
      key: 'rev',
      name: 'Revenue to target',
      value: 35.92,
      of: long ? ['£12,450,000', '£34,660,000'] : ['£397.66k', '£1,107k'],
      region: long ? 'United Kingdom and Ireland' : 'United Kingdom',
      pace: 41,
      history: [22.1, 24.0, 25.3, 27.8, 28.2, 29.9, 30.4, 31.0, 32.6, 33.1, 34.0, 35.2, 35.92],
      quarters: [
        { q: 'Q1', value: 104.2, of: ['£1,153k', '£1,107k'] },
        { q: 'Q2', value: 88.4, of: ['£979k', '£1,107k'] },
        { q: 'Q3', value: 97.1, of: ['£1,075k', '£1,107k'] },
        { q: 'Q4', value: 35.92, of: long ? ['£12,450,000', '£34,660,000'] : ['£397.66k', '£1,107k'], now: true },
      ],
    },
    {
      key: 'acc',
      name: 'New accounts',
      value: 64.2,
      of: ['1,284', '2,000 accounts'],
      region: 'All regions',
      pace: 41,
      history: [40.1, 41.6, 44.0, 45.2, 47.9, 50.3, 52.0, 54.8, 57.1, 59.0, 60.6, 62.9, 64.2],
      quarters: [
        { q: 'Q1', value: 91.0, of: ['1,820', '2,000'] },
        { q: 'Q2', value: 102.5, of: ['2,050', '2,000'] },
        { q: 'Q3', value: 99.6, of: ['1,992', '2,000'] },
        { q: 'Q4', value: 64.2, of: ['1,284', '2,000'], now: true },
      ],
    },
    {
      key: 'ctr',
      name: 'Contracts signed',
      value: 40.8,
      of: ['102', '250 contracts'],
      region: 'Enterprise',
      pace: 41,
      history: [30.2, 31.0, 31.8, 33.4, 34.1, 35.0, 35.9, 36.3, 37.7, 38.4, 39.1, 40.0, 40.8],
      quarters: [
        { q: 'Q1', value: 96.4, of: ['241', '250'] },
        { q: 'Q2', value: 100.8, of: ['252', '250'] },
        { q: 'Q3', value: 84.0, of: ['210', '250'] },
        { q: 'Q4', value: 40.8, of: ['102', '250'], now: true },
      ],
    },
  ];
}

/** A percent as the cards show it: two decimals under 100, one above. */
export function metricPct(value: number): string {
  return value >= 100 ? value.toFixed(1) : value.toFixed(2);
}

/** Width of a bar for a percent of target, capped at the track. */
export function metricBar(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/* ── pace ───────────────────────────────────────────────────────────────── */

export type MetricPaceStatus = 'behind' | 'ahead' | 'on' | 'hit' | 'missed';

export interface MetricPace {
  status: MetricPaceStatus;
  /** Points ahead (positive) or behind (negative) of today's pace; null for a closed quarter. */
  gap: number | null;
  /** Where the quarter lands at this rate, in percent of target; null for a closed quarter. */
  land: number | null;
  /** Points over or short of target for a closed quarter, to one decimal. */
  closed: string | null;
  /** Percent of the bar where the Today mark sits; null for a closed quarter. */
  mark: number | null;
}

/** Within this many points of today's pace counts as on pace. */
const METRIC_PACE_TOLERANCE = 2;

export function metricPace(kpi: MetricKpi, quarter: number): MetricPace {
  const q = kpi.quarters[quarter] as MetricQuarter;
  if (!q.now) {
    const hit = q.value >= 100;
    return { status: hit ? 'hit' : 'missed', gap: null, land: null, closed: Math.abs(q.value - 100).toFixed(1), mark: null };
  }
  const gap = q.value - kpi.pace;
  const status: MetricPaceStatus = gap < -METRIC_PACE_TOLERANCE ? 'behind' : gap > METRIC_PACE_TOLERANCE ? 'ahead' : 'on';
  return { status, gap, land: Math.round((q.value / kpi.pace) * 100), closed: null, mark: kpi.pace };
}

/** Whole points a pace gap is worth in a sentence ("5"). */
export function metricGapPoints(gap: number): string {
  return String(Math.abs(Math.round(gap)));
}

/**
 * Message text with `**strong**` runs, split into pieces the views draw as
 * `<b>` (no HTML ever passes through the translations).
 */
function metricSplitStrong(text: string): Array<{ text: string; strong: boolean }> {
  return text
    .split('**')
    .map((part, i) => ({ text: part, strong: i % 2 === 1 }))
    .filter((piece) => piece.text !== '');
}

export interface MetricPiece {
  text: string;
  strong: boolean;
  /** An en dash: drawn narrow, because Satoshi's draws as long as an em dash. */
  dash: boolean;
}

/** Message text as pieces for the views: `**strong**` runs and en dashes, never HTML. */
export function metricRich(text: string): MetricPiece[] {
  const out: MetricPiece[] = [];
  for (const run of metricSplitStrong(text)) {
    run.text.split(/(–)/).forEach((part) => {
      if (part) out.push({ text: part, strong: run.strong, dash: part === '–' });
    });
  }
  return out;
}

/* ── the thirteen weeks ─────────────────────────────────────────────────── */

/** "2 Nov": the Monday `index` of 13 (12 is this week). */
export function metricWeekLabel(index: number): string {
  const d = new Date(THIS_WEEK.getFullYear(), THIS_WEEK.getMonth(), THIS_WEEK.getDate() - (METRIC_LAST_WEEK - index) * 7);
  return `${d.getDate()} ${FILTER_MONTHS[d.getMonth()]}`;
}

function metricWeekClamp(index: number): number {
  return Math.max(0, Math.min(METRIC_LAST_WEEK, Math.round(index)));
}

/** The week under a pointer at `x` of a scrubber `width` wide. */
export function metricWeekFromX(x: number, width: number): number {
  return width > 0 ? metricWeekClamp((x / width) * METRIC_LAST_WEEK) : METRIC_LAST_WEEK;
}

/** The slider keys: arrows step, Home and End jump. Null for any other key. */
export function metricScrubKey(key: string, week: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowUp') return metricWeekClamp(week + 1);
  if (key === 'ArrowLeft' || key === 'ArrowDown') return metricWeekClamp(week - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return METRIC_LAST_WEEK;
  return null;
}

export interface MetricScrub {
  /** Points of the line in a `width` x `height` box. */
  points: Array<[number, number]>;
  /** The line as an SVG `points` attribute. */
  line: string;
  /** The filled area under the line as an SVG path. */
  area: string;
}

export const METRIC_SCRUB_W = 264;
export const METRIC_SCRUB_H = 84;

/** The line drawn large: padded so the stroke and the knob never touch the box. */
export function metricScrub(history: readonly number[], width = METRIC_SCRUB_W, height = METRIC_SCRUB_H): MetricScrub {
  const lo = Math.min(...history) - 2;
  const hi = Math.max(...history) + 1;
  const points = history.map((v, i): [number, number] => [(i / (history.length - 1)) * width, height - 4 - ((v - lo) / (hi - lo)) * (height - 10)]);
  const fix = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  return { points, line: points.map(fix).join(' '), area: `M0,${height} L${points.map(fix).join(' L')} L${width},${height} Z` };
}

/** The tiles' sparkline: a 120 x 28 polyline of the same history. */
export function metricSpark(history: readonly number[], width = 120, height = 28): string {
  const lo = Math.min(...history);
  const hi = Math.max(...history);
  return history
    .map((v, i) => `${((i / (history.length - 1)) * width).toFixed(1)},${(height - 3 - ((v - lo) / (hi - lo || 1)) * (height - 6)).toFixed(1)}`)
    .join(' ');
}

/* ── hover intent ───────────────────────────────────────────────────────── */

export interface MetricHoverOptions {
  /** Pause before a hover opens the card (ms). Default 380. */
  delay?: number;
  /** Pause before leaving closes it (ms). Default 220. */
  leaveDelay?: number;
  /** After a card closed, hovering another tile within this time opens at once (ms). Default 400. */
  warm?: number;
  open: (index: number) => void;
  close: () => void;
  /** The card is open or pinned: another tile opens at once. */
  isOpen: () => boolean;
  /** Pinned or holding the pointer or focus: leaving must not close it. */
  isHeld: () => boolean;
  now?: () => number;
}

export interface MetricHover {
  enter: (index: number) => void;
  leave: () => void;
  /** Cancels both timers (on focus, a click, unmount). */
  cancel: () => void;
  /** Marks a card as just closed or opened, so the next hover is immediate. */
  warm: () => void;
}

/**
 * Hover-card timing: a hover opens after `delay`, at once when a card is open
 * or was a moment ago; leaving closes after `leaveDelay` unless the card is held
 * (pinned, or the pointer or focus is inside). Focus is handled by the view: it
 * opens the card at once, without taking focus.
 */
export function createMetricHover(options: MetricHoverOptions): MetricHover {
  const { delay = 380, leaveDelay = 220, warm = 400, open, close, isOpen, isHeld, now = () => Date.now() } = options;
  let inT: ReturnType<typeof setTimeout> | undefined;
  let outT: ReturnType<typeof setTimeout> | undefined;
  let warmAt = 0;
  const cancel = () => {
    clearTimeout(inT);
    clearTimeout(outT);
  };
  return {
    enter(index) {
      clearTimeout(outT);
      clearTimeout(inT);
      const go = () => open(index);
      if (isOpen() || now() - warmAt < warm) go();
      else inT = setTimeout(go, delay);
    },
    leave() {
      clearTimeout(inT);
      clearTimeout(outT);
      outT = setTimeout(() => {
        if (!isHeld()) close();
      }, leaveDelay);
    },
    cancel,
    warm() {
      warmAt = now();
    },
  };
}

/* ── placement inside the stage ─────────────────────────────────────────── */

export interface MetricRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MetricPlaceOptions {
  /** Preferred side. Default bottom. */
  side?: FloatingSide;
  /** Never flip off the bottom (a narrow stage grows downwards instead). */
  grow?: boolean;
  /** Gap between the tile and the card (px). Default 10. */
  gap?: number;
  /** Distance kept from the stage edges (px). Default 8. */
  margin?: number;
}

export interface MetricPlacement {
  x: number;
  y: number;
  side: FloatingSide;
  /** Where the caret sits from the card's start edge, or null when it cannot land on the tile. */
  caret: number | null;
  /** The stage height the card needs to sit fully inside it (px). */
  needs: number;
}

/** Card width: the wanted width, never wider than the stage less a margin each side. */
export function metricCardWidth(wanted: number, stage: number, margin = 8): number {
  return Math.max(0, Math.min(wanted, stage - margin * 2));
}

/**
 * Places a card against a tile, both measured from the stage's top-left: flips
 * to the other side when the first does not fit, shifts along the edge, and
 * says where a caret could point at the tile (not when the shift moved the card
 * too far for it). Rects are layout pixels, so it holds under a scaled stage.
 */
export function metricPlace(tile: MetricRect, card: { width: number; height: number }, stage: { width: number; height: number }, options: MetricPlaceOptions = {}): MetricPlacement {
  const { side = 'bottom', grow = false, gap = 10, margin = 8 } = options;
  const layout = computeFloatingLayout(tile, card, { left: 0, top: 0, width: stage.width, height: stage.height }, { side, align: 'center', offset: gap, flip: grow ? false : true, shift: true, padding: margin });
  const vertical = layout.side === 'top' || layout.side === 'bottom';
  const centre = vertical ? tile.left + tile.width / 2 - layout.x : tile.top + tile.height / 2 - layout.y;
  const size = vertical ? card.width : card.height;
  return {
    x: layout.x,
    y: layout.y,
    side: layout.side,
    caret: centre >= 20 && centre <= size - 20 ? Math.round(centre) : null,
    needs: Math.ceil(layout.y + card.height + margin * 2),
  };
}

/**
 * A tile's box measured from the stage's top-left with layout offsets, not
 * client rects, so it holds under a scaled or zoomed parent. The stage must be
 * a positioned ancestor of the tile.
 */
export function metricOffsetRect(el: HTMLElement, stage: HTMLElement): MetricRect {
  let left = 0;
  let top = 0;
  for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
    left += n.offsetLeft;
    top += n.offsetTop;
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

/** Not hidden itself or by an ancestor up to `root` (`hidden`, or `display: none` from any rule). */
function metricShown(el: HTMLElement, root: HTMLElement): boolean {
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    if (n.hidden || getComputedStyle(n).display === 'none') return false;
    if (n === root) break;
  }
  return true;
}

/** Elements inside a card that Tab can reach (shown ones only). */
export function metricTabbables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((el) => metricShown(el, root));
}
