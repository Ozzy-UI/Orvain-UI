import { clamp } from '../helpers';
import { createProgressStore, prefersReducedMotion, type ProgressStore, type ProgressTranslate } from './core';

/* Readings in their normal range: aligned columns (Refined), one ruler for every reading, the last reading's trail. State and maths only. */

export interface Reading {
  /** The test's name ("Potassium"). */
  name: string;
  /** The result, or null while it is pending. */
  value: number | null;
  /** The result that arrives when "Check again" is pressed on a pending row. */
  later?: number;
  unit: string;
  /** The normal range. */
  low: number;
  high: number;
  /** The ends of the ruler. */
  min: number;
  max: number;
  /** Earlier results, newest first. */
  previous: number[];
}

export type ReadingStatus = 'hi' | 'lo' | 'ok' | 'pend';

export const readingStatus = (r: Reading, v: number | null = r.value): ReadingStatus => (v == null ? 'pend' : v > r.high ? 'hi' : v < r.low ? 'lo' : 'ok');
export const readingFlagged = (r: Reading) => readingStatus(r) === 'hi' || readingStatus(r) === 'lo';
/** A value's place on the reading's own ruler, in percent. */
export const readingPlace = (r: Reading, v: number) => clamp(((v - r.min) / (r.max - r.min)) * 100, 0, 100);
/** A number without trailing zeros. */
const readingNum = (x: number) => String(Number(x.toFixed(2)));

/** The words for a status. */
const readingWord = (s: ReadingStatus): 'high' | 'low' | 'pending' | 'normal' => (s === 'hi' ? 'high' : s === 'lo' ? 'low' : s === 'pend' ? 'pending' : 'normal');

/** The spoken value of a reading with a result. */
const readingText = (t: ProgressTranslate, r: Reading, v = r.value as number) =>
  t('data.progress.readings.valueText', { value: v, unit: r.unit, status: t(`data.progress.readings.${readingStatus(r, v) === 'hi' ? 'highWord' : readingStatus(r, v) === 'lo' ? 'lowWord' : 'normalWord'}`), low: r.low, high: r.high });

/** The meter's accessible parts: a progressbar named for the wait while pending, a meter with its range otherwise. */
export function readingMeter(t: ProgressTranslate, r: Reading) {
  return r.value == null
    ? { role: 'progressbar' as const, label: t('data.progress.readings.pendingLabel', { name: r.name }) }
    : { role: 'meter' as const, label: r.name, min: r.min, max: r.max, now: r.value, text: readingText(t, r) };
}

/* ── one ruler: every reading's normal band in the same column ── */

/** A value's place on the shared ruler: the band is always 30 to 70, the rest scaled either side. */
export function readingRulerPlace(r: Reading, v: number) {
  if (v >= r.low && v <= r.high) return 30 + ((v - r.low) / (r.high - r.low)) * 40;
  if (v < r.low) return clamp(30 - ((r.low - v) / (r.low - r.min)) * 30, 1, 30);
  return clamp(70 + ((v - r.high) / (r.max - r.high)) * 30, 70, 99);
}

/** How far outside its band a reading sits on the shared ruler (-1 while pending). */
const readingOutside = (r: Reading) => (r.value == null ? -1 : Math.max(30 - readingRulerPlace(r, r.value), readingRulerPlace(r, r.value) - 70, 0));

/** The rows in the order the sort offers: the panel's own, or furthest out first. */
export const readingOrder = (rows: readonly Reading[], order: 'panel' | 'out') => {
  const idx = rows.map((_, i) => i);
  if (order === 'out') idx.sort((x, y) => readingOutside(rows[y] as Reading) - readingOutside(rows[x] as Reading));
  return idx;
};

/** How far a reading is above or below its normal range, for the ruler look. */
export function readingDistance(t: ProgressTranslate, r: Reading) {
  const s = readingStatus(r);
  if (s === 'hi') return { tone: 'hi' as const, text: t('data.progress.readings.above', { n: readingNum((r.value as number) - r.high) }) };
  if (s === 'lo') return { tone: 'lo' as const, text: t('data.progress.readings.below', { n: readingNum(r.low - (r.value as number)) }) };
  if (s === 'ok') return { tone: 'ok' as const, text: t('data.progress.readings.inRange') };
  return null;
}

/* ── trend: the last reading leaves a trail ── */

/** The trail between the previous result and this one, and the sentence about the change. */
export function readingTrend(t: ProgressTranslate, r: Reading, since: string) {
  const s = readingStatus(r);
  const prev = r.previous[0] as number;
  const from = readingPlace(r, prev);
  const to = s === 'pend' ? from : readingPlace(r, r.value as number);
  const change = s === 'pend' ? 0 : (r.value as number) - prev;
  const label =
    s === 'pend'
      ? t('data.progress.readings.pendingLast', { name: r.name, value: prev, unit: r.unit })
      : `${r.name}, ${readingText(t, r)}; ${change === 0 ? t('data.progress.readings.unchangedWord') : t(change > 0 ? 'data.progress.readings.risingSince' : 'data.progress.readings.fallingSince', { n: readingNum(Math.abs(change)), date: since })}`;
  const line =
    s === 'pend'
      ? { arrow: null, text: t('data.progress.readings.lastResult', { value: prev, unit: r.unit }) }
      : change === 0
        ? { arrow: null, text: t('data.progress.readings.unchanged') }
        : { arrow: change > 0 ? ('up' as const) : ('down' as const), text: t(change > 0 ? 'data.progress.readings.rising' : 'data.progress.readings.falling', { n: readingNum(Math.abs(change)) }) };
  return { from, to, trailLeft: Math.min(from, to), trailWidth: Math.abs(to - from), label, line };
}

/** The history cells of a row: this result, then the earlier ones, with the date of each. */
export function readingHistory(t: ProgressTranslate, r: Reading, dates: readonly string[]) {
  return [r.value, ...r.previous].map((v, k) => {
    const s = readingStatus(r, v);
    return { current: k === 0, date: dates[k] ?? '', status: s, value: v == null ? t('data.progress.readings.due') : String(v), word: t(`data.progress.readings.${readingWord(s)}Cap`) };
  });
}

/* ── the machine: results arrive for pending rows ── */

export interface ReadingsState {
  rows: Reading[];
  /** A pending row is being checked. */
  checking: boolean;
}

export interface ReadingsEvents {
  onCheck?: ((name: string) => void) | undefined;
  /** A pending result arrived. */
  onArrive?: ((index: number) => void) | undefined;
}

export interface ReadingsMachine {
  store: ProgressStore<ReadingsState>;
  /** The latest callbacks; call on every render. */
  listen: (events: ReadingsEvents) => void;
  check: () => void;
  destroy: () => void;
}

/** "Check again" on the pending row: its result arrives a moment later. */
export function createReadingsMachine(rows: readonly Reading[]): ReadingsMachine {
  const store = createProgressStore<ReadingsState>({ rows: rows.map((r) => ({ ...r })), checking: false });
  let events: ReadingsEvents = {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const machine: ReadingsMachine = {
    store,
    listen: (next) => {
      events = next;
    },
    check: () => {
      const s = store.get();
      const at = s.rows.findIndex((r) => r.value == null);
      if (at < 0 || s.checking) return;
      store.set({ checking: true });
      events.onCheck?.((s.rows[at] as Reading).name);
      timer = setTimeout(
        () => {
          const cur = store.get();
          store.set({ checking: false, rows: cur.rows.map((r, i) => (i === at ? { ...r, value: r.later ?? r.low } : r)) });
          events.onArrive?.(at);
        },
        prefersReducedMotion() ? 300 : 1300,
      );
    },
    destroy: () => clearTimeout(timer),
  };
  return machine;
}
