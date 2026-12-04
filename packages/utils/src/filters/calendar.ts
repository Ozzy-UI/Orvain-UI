/**
 * State and maths of the Calendar filter blocks: the range calendar grid and
 * its date-grid keys (Today / preset / range), the brush strip (a range drawn
 * as a band over daily bars), and the typed range ("last 2 weeks", "q3").
 * Pure and markup-free: the React and Vue views own the elements, this owns
 * which days are in the band, where a key moves, and what a phrase means.
 * Builds on the shared filter engine in ./index (presets, parser, ledger).
 */
import {
  filterAddDays,
  filterDayIndex,
  filterFormatDay,
  filterFormatRange,
  filterParseRange,
  filterPlural,
  filterSameDay,
  filterSearchMatches,
  filterSpanDays,
  FILTER_MONTHS,
  FILTER_MONTHS_LONG,
  FILTER_PRESETS,
  FILTER_TODAY,
  type FilterTx,
} from './index';
import type { OrvainMessageKey } from '../i18n';

/* ── the range calendar ─────────────────────────────────────────────────── */

/** Weekday headings, Monday first. */
export const FILTER_WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const;

/** The earliest day the calendar can show or pick. */
function filterCalFloor(): Date {
  return new Date(2026, 0, 1);
}

/** Today and the floor bound every pick. */
export function filterCalDisabled(date: Date): boolean {
  return date > FILTER_TODAY || date < filterCalFloor();
}

function filterCalClamp(date: Date): Date {
  if (date > FILTER_TODAY) return FILTER_TODAY;
  const floor = filterCalFloor();
  return date < floor ? floor : date;
}

export interface FilterCalView {
  a: Date | null;
  b: Date | null;
  /** The day under the pointer (or the arrow keys) while the end is still open. */
  hover: Date | null;
  /** The day that holds the tab stop. */
  focus: Date;
  /** First day of the first month shown. */
  first: Date;
  /** One month on a phone, two otherwise. */
  months: number;
}

export interface FilterCalCell {
  key: string;
  /** Null for the blanks that start a month. */
  date: Date | null;
  day: number;
  tabbable: boolean;
  disabled: boolean;
  today: boolean;
  /** Either end of the range. */
  edge: boolean;
  start: boolean;
  end: boolean;
  /** Part of the range, ends included (aria-selected). */
  selected: boolean;
  /** Strictly between the chosen ends (aria-selected). */
  inside: boolean;
  /** Strictly inside the drawn band: between the start and the end, or the end still being previewed. */
  inBand: boolean;
  /** The lighter band that previews the end. */
  preview: boolean;
  /** The band starts here (the range's first day). */
  bandStart: boolean;
  /** The band ends here (the range's or the preview's last day). */
  bandEnd: boolean;
  /** The band is rounded here: first column or first of the month. */
  rowStart: boolean;
  /** The band is rounded here: last column or last of the month. */
  rowEnd: boolean;
  /** The full date for the accessible name. */
  label: string;
}

export interface FilterCalMonth {
  key: string;
  title: string;
  weeks: FilterCalCell[][];
}

const LONG_DAY = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

/** The first month to show when focus lands on a day. Two months show the previous one too when the day is in the current month. */
export function filterCalFirstMonth(focus: Date, months: number): Date {
  const inToday = focus.getMonth() === FILTER_TODAY.getMonth() && focus.getFullYear() === FILTER_TODAY.getFullYear();
  return new Date(focus.getFullYear(), focus.getMonth() - (months === 2 && inToday ? 1 : 0), 1);
}

/** Whether a day is inside the months shown. */
export function filterCalInView(first: Date, months: number, day: Date): boolean {
  const end = new Date(first.getFullYear(), first.getMonth() + months, 0);
  return day >= first && day <= end;
}

/** Scrolls the months just far enough to show a day. */
export function filterCalReveal(first: Date, months: number, day: Date): Date {
  if (filterCalInView(first, months, day)) return first;
  return day > first ? new Date(day.getFullYear(), day.getMonth() - months + 1, 1) : new Date(day.getFullYear(), day.getMonth(), 1);
}

export function filterCalShiftMonths(first: Date, by: number): Date {
  return new Date(first.getFullYear(), first.getMonth() + by, 1);
}

export function filterCalCanPrev(first: Date): boolean {
  return filterCalShiftMonths(first, -1) >= filterCalFloor();
}

export function filterCalCanNext(first: Date, months: number): boolean {
  return filterCalShiftMonths(first, months) <= FILTER_TODAY;
}

/** The grid of every month shown: weeks of seven cells with the band flags. */
export function filterCalMonths(view: FilterCalView): FilterCalMonth[] {
  const { a, b, hover, focus, first, months } = view;
  const end = b ?? (hover && a && hover > a ? hover : null);
  const preview = !b && !!end;
  const out: FilterCalMonth[] = [];
  for (let m = 0; m < months; m++) {
    const md = new Date(first.getFullYear(), first.getMonth() + m, 1);
    const count = new Date(md.getFullYear(), md.getMonth() + 1, 0).getDate();
    const lead = (md.getDay() + 6) % 7;
    const cells: FilterCalCell[] = [];
    for (let i = 0; i < lead; i++) {
      cells.push({
        key: `b${i}`, date: null, day: 0, tabbable: false, disabled: true, today: false, edge: false, start: false, end: false,
        selected: false, inside: false, inBand: false, preview: false, bandStart: false, bandEnd: false, rowStart: false, rowEnd: false, label: '',
      });
    }
    for (let day = 1; day <= count; day++) {
      const date = new Date(md.getFullYear(), md.getMonth(), day);
      const col = (lead + day - 1) % 7;
      const edge = filterSameDay(date, a) || filterSameDay(date, b);
      const inside = !!(a && b && date > a && date < b);
      cells.push({
        key: `${md.getFullYear()}-${md.getMonth()}-${day}`,
        date,
        day,
        tabbable: filterSameDay(date, focus),
        disabled: filterCalDisabled(date),
        today: filterSameDay(date, FILTER_TODAY),
        edge,
        start: filterSameDay(date, a),
        end: filterSameDay(date, b),
        selected: edge || inside,
        inside,
        inBand: !!(a && end && date > a && date < end),
        preview,
        bandStart: !!(a && end && filterSameDay(date, a)),
        bandEnd: !!(end && filterSameDay(date, end)),
        rowStart: col === 0 || day === 1,
        rowEnd: col === 6 || day === count,
        label: LONG_DAY.format(date),
      });
    }
    const weeks: FilterCalCell[][] = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    out.push({ key: `${md.getFullYear()}-${md.getMonth()}`, title: `${FILTER_MONTHS_LONG[md.getMonth()]} ${md.getFullYear()}`, weeks });
  }
  return out;
}

/**
 * Where a key moves the focused day, or null when the key is not a grid key.
 * Arrows a day and a week, Home and End the week's ends, Page Up and Down a
 * month (a year with Shift). Always clamped to the days that can be picked.
 */
export function filterCalMove(key: string, shift: boolean, focus: Date): Date | null {
  let next: Date;
  switch (key) {
    case 'ArrowLeft': next = filterAddDays(focus, -1); break;
    case 'ArrowRight': next = filterAddDays(focus, 1); break;
    case 'ArrowUp': next = filterAddDays(focus, -7); break;
    case 'ArrowDown': next = filterAddDays(focus, 7); break;
    case 'Home': next = filterAddDays(focus, -((focus.getDay() + 6) % 7)); break;
    case 'End': next = filterAddDays(focus, 6 - ((focus.getDay() + 6) % 7)); break;
    case 'PageUp': next = new Date(focus.getFullYear(), focus.getMonth() - (shift ? 12 : 1), focus.getDate()); break;
    case 'PageDown': next = new Date(focus.getFullYear(), focus.getMonth() + (shift ? 12 : 1), focus.getDate()); break;
    default: return null;
  }
  return filterCalClamp(next);
}

/** One pick: the first press starts a range, the second ends it (swapped if earlier), a third starts over. */
export function filterCalChoose(a: Date | null, b: Date | null, day: Date): { a: Date; b: Date | null } | null {
  if (filterCalDisabled(day)) return null;
  if (!a || b) return { a: day, b: null };
  return day < a ? { a: day, b: a } : { a, b: day };
}

/** The readout under the calendar: "Nov 1 – Nov 7, 2026 · 7 days", or what is still missing. */
export function filterCalSummary(a: Date, b: Date | null): { range: string; days: string | null } {
  return b ? { range: filterFormatRange(a, b), days: filterPlural(filterSpanDays(a, b), 'day', 'days') } : { range: filterFormatDay(a, true), days: null };
}

/* ── the filter and display options of the first direction ──────────────── */

/** Filter menu: type and status, as `group:value` keys. Within a group the choices add up, across groups they narrow. */
export const FILTER_CAL_FILTERS: ReadonlyArray<{ group: 'type' | 'status'; values: readonly string[] }> = [
  { group: 'type', values: ['Income', 'Expense'] },
  { group: 'status', values: ['Paid', 'Pending', 'Failed', 'Refunded'] },
];

export const FILTER_CAL_DISPLAY = ['compact', 'cents'] as const;
export type FilterCalDisplay = (typeof FILTER_CAL_DISPLAY)[number];

function typeWord(tx: FilterTx): string {
  return tx.type === 'income' ? 'Income' : 'Expense';
}

/** Whether a row passes the picked `type:` and `status:` keys. */
function filterCalPasses(tx: FilterTx, picked: ReadonlySet<string>): boolean {
  if (!picked.size) return true;
  const of = (group: string) => [...picked].filter((k) => k.startsWith(`${group}:`)).map((k) => k.slice(group.length + 1));
  const types = of('type');
  const statuses = of('status');
  return (!types.length || types.includes(typeWord(tx))) && (!statuses.length || statuses.includes(tx.status));
}

/** The rows in a range that match the search and the picked filters. */
export function filterCalRows(
  ledger: readonly FilterTx[],
  range: readonly [Date, Date],
  query = '',
  picked: ReadonlySet<string> = new Set(),
): FilterTx[] {
  const [a, b] = range;
  return ledger.filter((tx) => tx.date >= a && tx.date <= b && filterSearchMatches(tx, query) && filterCalPasses(tx, picked));
}

/** The message key of each preset's name. */
export const FILTER_CAL_PRESET_KEYS = {
  today: 'data.filterCalendar.p_today',
  yday: 'data.filterCalendar.p_yday',
  '7d': 'data.filterCalendar.p_7d',
  '30d': 'data.filterCalendar.p_30d',
  '90d': 'data.filterCalendar.p_90d',
  mon: 'data.filterCalendar.p_mon',
  lmon: 'data.filterCalendar.p_lmon',
} as const satisfies Record<string, OrvainMessageKey>;

/** Every `type:` and `status:` key of the Filter menu, in menu order. */
export const FILTER_CAL_FILTER_KEYS: readonly string[] = FILTER_CAL_FILTERS.flatMap((g) => g.values.map((v) => `${g.group}:${v}`));

/** The preset a range stands for, by key ("today", "30d"…), if any. */
export function filterCalPresetKey(range: readonly [Date, Date]): string | null {
  const hit = FILTER_PRESETS.find((p) => {
    const [x, y] = p.range();
    return filterSameDay(x, range[0]) && filterSameDay(y, range[1]);
  });
  return hit ? hit.key : null;
}

/* ── the brush strip ────────────────────────────────────────────────────── */

/** The days the strip draws: the ledger start to today. */
export function filterBrushDays(): number {
  return filterDayIndex(FILTER_TODAY) + 1;
}

/** The snap lengths of the strip's capsule. */
export const FILTER_BRUSH_PRESETS: readonly number[] = [7, 30, 90];

export interface FilterBrushRange {
  /** Index of the first day of the band. */
  s: number;
  /** Index of the last day of the band. */
  e: number;
}

export interface FilterBrushBar {
  /** Height in percent of the strip, never below 4. */
  height: number;
  today: boolean;
}

/** One bar per day, as tall as the day's spending. */
export function filterBrushBars(ledger: readonly FilterTx[]): FilterBrushBar[] {
  const n = filterBrushDays();
  const per = Array.from({ length: n }, () => 0);
  for (const tx of ledger) {
    const i = filterDayIndex(tx.date);
    if (i >= 0 && i < n) per[i] = (per[i] ?? 0) + tx.amount;
  }
  const max = Math.max(1, ...per);
  return per.map((v, i) => ({ height: Math.max(4, Math.round((v / max) * 100)), today: i === n - 1 }));
}

/** Month marks under the strip: where each month after the first begins. */
export function filterBrushMonths(): Array<{ label: string; left: number }> {
  const n = filterBrushDays();
  const out: Array<{ label: string; left: number }> = [];
  for (let m = 7; m <= 10; m++) out.push({ label: FILTER_MONTHS[m] as string, left: (filterDayIndex(new Date(2026, m, 1)) / n) * 100 });
  return out;
}

export function filterBrushDates(r: FilterBrushRange): [Date, Date] {
  return [filterAddDays(new Date(2026, 7, 1), r.s), filterAddDays(new Date(2026, 7, 1), r.e)];
}

/** The band that ends today and is `days` long. */
export function filterBrushPreset(days: number): FilterBrushRange {
  const n = filterBrushDays();
  return { s: Math.max(0, n - days), e: n - 1 };
}

/** Which snap length the band equals (it must end today), or -1: the Custom case. */
export function filterBrushPresetIndex(r: FilterBrushRange): number {
  const n = filterBrushDays();
  return r.e === n - 1 ? FILTER_BRUSH_PRESETS.findIndex((d) => d === r.e - r.s + 1) : -1;
}

/** The arrows step back or forward a whole period; the band keeps its length and stops at the ends. */
export function filterBrushStep(r: FilterBrushRange, dir: -1 | 1): FilterBrushRange {
  const n = filterBrushDays();
  const len = r.e - r.s + 1;
  let s = r.s + dir * len;
  let e = r.e + dir * len;
  if (s < 0) {
    s = 0;
    e = len - 1;
  }
  if (e > n - 1) {
    e = n - 1;
    s = n - len;
  }
  return { s, e };
}

export function filterBrushCanStep(r: FilterBrushRange, dir: -1 | 1): boolean {
  return dir < 0 ? r.s > 0 : r.e < filterBrushDays() - 1;
}

/** Rows whose day falls inside the band. */
export function filterBrushRows(ledger: readonly FilterTx[], r: FilterBrushRange, query = ''): FilterTx[] {
  return ledger.filter((tx) => {
    const i = filterDayIndex(tx.date);
    return i >= r.s && i <= r.e && filterSearchMatches(tx, query);
  });
}

/* ── the typed range ────────────────────────────────────────────────────── */

/** The label of a typed span: the field then shows the dates themselves. */
export const FILTER_TYPED_DATES = 'Dates';

export type FilterTypedGroup = 'understood' | 'recent' | 'presets';

export interface FilterTypedItem {
  key: string;
  group: FilterTypedGroup;
  /** The label that goes into the field once chosen: "Last 30 days", or the dates for a typed span. */
  label: string;
  range: [Date, Date];
  /** First line of the option. */
  title: string;
  /** Second line: the dates and the day count. */
  meta: string;
  /** A phrase the card has just understood. */
  fresh: boolean;
}

/** What the field starts with: Last 30 days. */
export function filterTypedInitial(): { label: string; range: [Date, Date] } {
  const p = FILTER_PRESETS.find((x) => x.key === '30d')!;
  return { label: p.label, range: p.range() };
}

/** Ranges used before, offered while the field is empty. */
function filterTypedRecent(): Array<{ label: string; range: [Date, Date] }> {
  return [
    { label: 'Q3 2026', range: [new Date(2026, 6, 1), new Date(2026, 8, 30)] },
    { label: FILTER_TYPED_DATES, range: [new Date(2026, 8, 14), new Date(2026, 8, 25)] },
  ];
}

const days = (r: [Date, Date]) => filterPlural(filterSpanDays(r[0], r[1]), 'day', 'days');

/** The text a chosen item puts in the field. */
export function filterTypedLabel(item: { label: string; range: [Date, Date] }): string {
  return item.label === FILTER_TYPED_DATES ? filterFormatRange(item.range[0], item.range[1], { spoken: true }) : item.label;
}

function toItem(key: string, group: FilterTypedGroup, g: { label: string; range: [Date, Date] }, fresh = false): FilterTypedItem {
  const dates = g.label === FILTER_TYPED_DATES;
  return {
    key,
    group,
    label: g.label,
    range: g.range,
    title: dates ? filterFormatRange(g.range[0], g.range[1]) : g.label,
    meta: dates ? days(g.range) : `${filterFormatRange(g.range[0], g.range[1])} · ${days(g.range)}`,
    fresh,
  };
}

/**
 * The options under the field: what the phrase was understood as, recent
 * ranges (only while the field is empty) and the presets that contain the
 * phrase. Empty list when nothing matches: the card then says which forms it
 * reads.
 */
export function filterTypedItems(term: string): FilterTypedItem[] {
  const t = term.trim();
  const out: FilterTypedItem[] = [];
  filterParseRange(t).forEach((g, i) => out.push(toItem(`u${i}`, 'understood', g, true)));
  if (!t) filterTypedRecent().forEach((g, i) => out.push(toItem(`r${i}`, 'recent', g)));
  FILTER_PRESETS.filter((p) => !t || p.label.toLowerCase().includes(t.toLowerCase())).forEach((p) =>
    out.push(toItem(`p${p.key}`, 'presets', { label: p.label, range: p.range() })),
  );
  return out;
}

/** Whether an item is the range the block currently holds. */
export function filterTypedIsCurrent(item: FilterTypedItem, current: readonly [Date, Date]): boolean {
  return filterSameDay(item.range[0], current[0]) && filterSameDay(item.range[1], current[1]);
}
