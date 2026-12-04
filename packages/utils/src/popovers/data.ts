/**
 * State and maths of the Data popover blocks (a card that describes one day
 * of a stacked bar chart): the demo impressions, totals and shares, the day
 * a key moves to, the rows of the device list, the hover-card timing and
 * where the card's tail lands. Framework-free and markup-free; the views live
 * in the React and Vue packages.
 */

import type { OrvainTranslate } from '../i18n/types';

/* ── devices ────────────────────────────────────────────────────────────── */

export type DataPopDeviceKey = 'mobile' | 'desktop' | 'tablet';
export type DataPopTone = 'blue' | 'violet' | 'ink';

export interface DataPopDevice {
  key: DataPopDeviceKey;
  /** The tone of the device's icon square. */
  tone: DataPopTone;
  /** What a device splits into, as shares that add up to 1. */
  sub: ReadonlyArray<readonly [name: string, share: number]>;
}

export const DATA_POP_DEVICES: readonly DataPopDevice[] = [
  { key: 'mobile', tone: 'blue', sub: [['iOS', 0.62], ['Android', 0.38]] },
  { key: 'desktop', tone: 'violet', sub: [['macOS', 0.55], ['Windows', 0.4], ['Linux', 0.05]] },
  { key: 'tablet', tone: 'ink', sub: [['iPadOS', 0.8], ['Android', 0.2]] },
];

/* ── days ───────────────────────────────────────────────────────────────── */

/** The demo series starts on Wednesday 4 February 2026. */
const FIRST_DAY = 4;
const FIRST_WEEKDAY = 3;
const COUNTS: ReadonlyArray<readonly [number, number, number]> = [
  [31, 9, 4], [28, 7, 3], [35, 6, 5], [40, 8, 4], [22, 3, 2], [18, 2, 1], [33, 7, 4],
  [38, 9, 6], [41, 6, 3], [36, 5, 4], [27, 4, 2], [21, 2, 2], [44, 3, 6], [49, 1, 5],
];

export interface DataPopDay {
  /** Position in the series, 0 to 13. */
  index: number;
  /** Day of the month (February 2026). */
  day: number;
  /** 0 is Sunday. */
  weekday: number;
  /** Impressions per device, in `DATA_POP_DEVICES` order. */
  values: readonly number[];
  /** The same day a week earlier, for the compare switch. */
  prev: readonly number[];
}

/** Fourteen days of impressions; `long` multiplies the figures by a thousand to test wide numbers. */
export function dataPopDays(long = false): DataPopDay[] {
  const mul = long ? 1000 : 1;
  return COUNTS.map((v, i) => ({
    index: i,
    day: FIRST_DAY + i,
    weekday: (FIRST_WEEKDAY + i) % 7,
    values: v.map((x) => x * mul),
    prev: v.map((x, j) => Math.round(x * mul * (0.72 + ((i * 5 + j * 7 + 3) % 9) / 20))),
  }));
}

export const dataPopTotal = (d: Pick<DataPopDay, 'values'>): number => d.values.reduce((a, b) => a + b, 0);

/** The largest daily total: the bar that fills the chart. */
export const dataPopMax = (days: readonly DataPopDay[]): number => Math.max(1, ...days.map(dataPopTotal));

/** A day's bar height as a percentage of the chart. */
export const dataPopHeight = (d: DataPopDay, max: number): number => Math.round((dataPopTotal(d) / max) * 1000) / 10;

export const dataPopFormat = (n: number): string => Math.round(n).toLocaleString('en-US');

/** A share as a whole percentage ("89%"). */
export function dataPopPercent(value: number, total: number): string {
  return `${total ? Math.round((value / total) * 100) : 0}%`;
}

export interface DataPopDelta {
  /** The signed change in percent. */
  pct: number;
  up: boolean;
  /** "+12%" or "−8%" (a real minus sign). */
  text: string;
}

/** The change of a device against the same day a week earlier. */
export function dataPopDelta(d: DataPopDay, device: number): DataPopDelta {
  const was = d.prev[device] ?? 0;
  const now = d.values[device] ?? 0;
  const pct = was ? Math.round(((now - was) / was) * 100) : 0;
  return { pct, up: pct >= 0, text: `${pct >= 0 ? '+' : '−'}${Math.abs(pct)}%` };
}

export interface DataPopSub {
  name: string;
  /** 0 to 1. */
  share: number;
  value: number;
}

/** What one device's figure splits into (iOS and Android under Mobile). */
export function dataPopSubs(device: DataPopDevice, value: number): DataPopSub[] {
  return device.sub.map(([name, share]) => ({ name, share, value: Math.round(value * share) }));
}

export interface DataPopLabels {
  /** "Tuesday 17 February" */
  long: string;
  /** "Tue 17 Feb" */
  short: string;
}

const WEEKDAY_LONG = [
  'data.popoverData.wd0', 'data.popoverData.wd1', 'data.popoverData.wd2', 'data.popoverData.wd3',
  'data.popoverData.wd4', 'data.popoverData.wd5', 'data.popoverData.wd6',
] as const;
const WEEKDAY_SHORT = [
  'data.popoverData.wds0', 'data.popoverData.wds1', 'data.popoverData.wds2', 'data.popoverData.wds3',
  'data.popoverData.wds4', 'data.popoverData.wds5', 'data.popoverData.wds6',
] as const;

/** A day's two labels, in the language the translator speaks. */
export function dataPopLabels(t: OrvainTranslate, d: DataPopDay): DataPopLabels {
  const month = (long: boolean) => t(long ? 'data.popoverData.monthLong' : 'data.popoverData.monthShort');
  return {
    long: `${t(WEEKDAY_LONG[d.weekday] ?? WEEKDAY_LONG[0])} ${d.day} ${month(true)}`,
    short: `${t(WEEKDAY_SHORT[d.weekday] ?? WEEKDAY_SHORT[0])} ${d.day} ${month(false)}`,
  };
}

/** A device's name; `long` gives the long desktop name the long-text toggle tests. */
export function dataPopDeviceName(t: OrvainTranslate, device: DataPopDeviceKey, long = false): string {
  if (device === 'mobile') return t('data.popoverData.device_mobile');
  if (device === 'tablet') return t('data.popoverData.device_tablet');
  return t(long ? 'data.popoverData.device_desktopLong' : 'data.popoverData.device_desktop');
}

/* ── keys ───────────────────────────────────────────────────────────────── */

/** Where a key in the chart or in the card moves the day to; null when the key does nothing. */
export function dataPopDayKey(index: number, count: number, key: string): number | null {
  if (key === 'ArrowRight') return Math.min(count - 1, index + 1);
  if (key === 'ArrowLeft') return Math.max(0, index - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

export type DataPopRowKey = { kind: 'focus'; index: number } | { kind: 'drill'; index: number };

/** The device list: arrows move between the rows (wrapping) and Right opens the focused one. */
export function dataPopRowKey(index: number, count: number, key: string): DataPopRowKey | null {
  if (index < 0 || count < 1) return null;
  if (key === 'ArrowDown') return { kind: 'focus', index: (index + 1) % count };
  if (key === 'ArrowUp') return { kind: 'focus', index: (index - 1 + count) % count };
  if (key === 'Home') return { kind: 'focus', index: 0 };
  if (key === 'End') return { kind: 'focus', index: count - 1 };
  if (key === 'ArrowRight') return { kind: 'drill', index };
  return null;
}

/** Left or Backspace in a device's breakdown goes back to the list. */
export const dataPopBackKey = (key: string): boolean => key === 'ArrowLeft' || key === 'Backspace';

/* ── placement ──────────────────────────────────────────────────────────── */

/** Below this width of the block the card sits under the column instead of above the bar. */
const DATA_POP_NARROW = 560;
export const DATA_POP_WIDTH_GLIDE = 248;

export type DataPopSide = 'top' | 'bottom';

export const dataPopSide = (blockWidth: number): DataPopSide => (blockWidth < DATA_POP_NARROW ? 'bottom' : 'top');

/** Where the card may go when it does not fit on its side: the opposite one, then beside the bar. */
export const DATA_POP_FALLBACKS = {
  top: ['bottom', 'right', 'left'],
  bottom: false,
} as const;

/** The tail needs this much card on both sides of the point it lands on. */
const TAIL_EDGE = 20;

/**
 * Where the tail sits, from the card's start edge, or null when the anchor's
 * centre is too near an edge for the tail to land on it (the card goes without).
 * `arrow` is the unclamped distance `computeFloatingLayout` reports with an arrow inset of zero.
 */
export function dataPopCaret(arrow: number | null | undefined, cardWidth: number): number | null {
  if (arrow == null || cardWidth <= 0) return null;
  return arrow >= TAIL_EDGE && arrow <= cardWidth - TAIL_EDGE ? arrow : null;
}

/* ── hover card timing ──────────────────────────────────────────────────── */

const DATA_POP_OPEN_MS = 320;
const DATA_POP_CLOSE_MS = 220;
const DATA_POP_WARM_MS = 400;

export interface DataPopHoverOptions {
  openMs?: number;
  closeMs?: number;
  /** After a card opened or closed this recently the next one opens at once. */
  warmMs?: number;
  isOpen: () => boolean;
  isPinned: () => boolean;
  /** The pointer or focus is on the card itself or on a column. */
  isHeld: () => boolean;
  open: (index: number) => void;
  close: () => void;
  now?: () => number;
}

export interface DataPopHover {
  /** The pointer reached column `index`. */
  enter: (index: number) => void;
  /** The pointer left a column or the card. */
  leave: () => void;
  /** The pointer reached the card: keep it. */
  hold: () => void;
  /** Note that a card opened or closed (starts the warm window). */
  touch: () => void;
  cancel: () => void;
}

/**
 * The timing of a hover card that travels: it opens after a short delay, but
 * at once while another card was just open ("warm"), so moving along the bars
 * glides without waiting; it closes a moment after the pointer leaves unless
 * it is pinned or held.
 */
export function createDataPopHover(o: DataPopHoverOptions): DataPopHover {
  const openMs = o.openMs ?? DATA_POP_OPEN_MS;
  const closeMs = o.closeMs ?? DATA_POP_CLOSE_MS;
  const warmMs = o.warmMs ?? DATA_POP_WARM_MS;
  const now = o.now ?? (() => Date.now());
  let tIn: ReturnType<typeof setTimeout> | undefined;
  let tOut: ReturnType<typeof setTimeout> | undefined;
  let warm = -Infinity;
  const clear = () => {
    clearTimeout(tIn);
    clearTimeout(tOut);
  };
  return {
    enter(index) {
      clear();
      if (o.isPinned()) return;
      if (o.isOpen() || now() - warm < warmMs) o.open(index);
      else tIn = setTimeout(() => o.open(index), openMs);
    },
    leave() {
      clearTimeout(tIn);
      clearTimeout(tOut);
      if (o.isPinned()) return;
      tOut = setTimeout(() => {
        if (!o.isPinned() && !o.isHeld()) o.close();
      }, closeMs);
    },
    hold() {
      clearTimeout(tOut);
    },
    touch() {
      warm = now();
    },
    cancel: clear,
  };
}
