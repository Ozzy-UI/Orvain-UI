/**
 * The state-free maths of the calendar header blocks: periods and their titles, the rolling title, the day bars,
 * the month ruler, the search hits. Days are `YYYY-MM-DD` strings. Nothing here builds markup.
 */
import type { CalendarWeekStart } from './grid';
import {
  addIsoDays,
  dayEvents,
  evEnd,
  evStart,
  fromIso,
  longDay,
  monthName,
  monthShort,
  toIso,
  weekdayNames,
  type CalEvent,
  type CalNow,
} from './model';
import { weekDaysOf, type WeekView } from './weekView';

export type HeaderLayout = 'actions' | 'filter' | 'search' | 'dateTile' | 'dayStrip';
export type HeaderLook = 'refined' | 'ink' | 'lens';
export type HeaderT = (key: string, values?: Record<string, string | number>) => string;

const daysIn = (y: number, m: number): number => new Date(y, m + 1, 0).getDate();
const clampDay = (y: number, m: number, d: number): string => toIso(new Date(y, m, Math.min(d, daysIn(y, m))));

/** First and last day of the period the view shows around `sel`. */
export function headerBounds(view: WeekView, sel: string, weekStartsOn: CalendarWeekStart): [string, string] {
  if (view === 'day') return [sel, sel];
  if (view === 'week') {
    const days = weekDaysOf(sel, 'week', weekStartsOn);
    return [days[0] as string, days[6] as string];
  }
  const d = fromIso(sel);
  return [toIso(new Date(d.getFullYear(), d.getMonth(), 1)), toIso(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
}

/** The day one step on: a day, a week, or a month (the date kept, or the month's last day). */
export function headerStep(view: WeekView, sel: string, dir: 1 | -1): string {
  if (view === 'day') return addIsoDays(sel, dir);
  if (view === 'week') return addIsoDays(sel, 7 * dir);
  return monthStep(sel, dir);
}
/** The same date a month on (or the month's last day). */
export function monthStep(sel: string, dir: number): string {
  const d = fromIso(sel);
  return clampDay(d.getFullYear(), d.getMonth() + dir, d.getDate());
}
/** The first day of the month (or of the year in the month view) of `sel`, or the last. */
export function headerEdge(view: WeekView, sel: string, edge: 'start' | 'end'): string {
  const d = fromIso(sel);
  if (edge === 'start') return toIso(new Date(d.getFullYear(), view === 'month' ? 0 : d.getMonth(), 1));
  return toIso(view === 'month' ? new Date(d.getFullYear(), 11, 1) : new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

/** "Sunday, 26 April", "20 – 26 April", "27 Apr – 3 May", "28 Dec 2026 – 3 Jan 2027" or "April 2026". */
export function headerTitle(view: WeekView, sel: string, weekStartsOn: CalendarWeekStart, locale = 'en'): string {
  const d = fromIso(sel);
  if (view === 'day') return longDay(d, locale);
  if (view === 'month') return `${monthName(d, locale)} ${d.getFullYear()}`;
  const [a0, b0] = headerBounds('week', sel, weekStartsOn);
  const a = fromIso(a0);
  const b = fromIso(b0);
  if (a.getFullYear() !== b.getFullYear()) return `${a.getDate()} ${monthShort(a, locale)} ${a.getFullYear()} – ${b.getDate()} ${monthShort(b, locale)} ${b.getFullYear()}`;
  return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${monthName(b, locale)}` : `${a.getDate()} ${monthShort(a, locale)} – ${b.getDate()} ${monthShort(b, locale)}`;
}
/** The Ink title: the month view shows the month alone (the year moves to the overline). */
export const headerInkTitle = (view: WeekView, sel: string, weekStartsOn: CalendarWeekStart, locale = 'en'): string =>
  view === 'month' ? monthName(fromIso(sel), locale) : headerTitle(view, sel, weekStartsOn, locale);

/** ISO week number of a day. */
function isoWeekNumber(iso: string): number {
  const d = fromIso(iso);
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y0.getTime()) / 864e5 + 1) / 7);
}
/** The small line over the Ink title: "Week 18 · 2026" or "Q2 · 2026" (the year is left out when the title carries it). */
export function headerOverline(view: WeekView, sel: string, weekStartsOn: CalendarWeekStart, t: HeaderT, locale = 'en'): string {
  const d = fromIso(sel);
  if (view === 'month') return t('calendar.header.overline', { label: t('calendar.header.quarter', { n: Math.floor(d.getMonth() / 3) + 1 }), year: d.getFullYear() });
  const title = headerTitle(view, sel, weekStartsOn, locale);
  const [a] = headerBounds('week', sel, weekStartsOn);
  const label = t('calendar.header.weekNumber', { n: isoWeekNumber(addIsoDays(a, 1)) });
  return /\d{4}/.test(title) ? label : t('calendar.header.overline', { label, year: d.getFullYear() });
}

/** "Today", "This week", "Next month", "In 3 weeks", "2 days ago": the period against today. */
export function headerRelative(view: WeekView, sel: string, today: string, weekStartsOn: CalendarWeekStart, t: HeaderT): string {
  const [a, b] = headerBounds(view, sel, weekStartsOn);
  if (today >= a && today <= b) return t(view === 'day' ? 'calendar.header.relToday' : view === 'week' ? 'calendar.header.relThisWeek' : 'calendar.header.relThisMonth');
  let n: number;
  if (view === 'day') {
    n = Math.round((fromIso(sel).getTime() - fromIso(today).getTime()) / 864e5);
    if (n === 1) return t('calendar.header.relTomorrow');
    if (n === -1) return t('calendar.header.relYesterday');
  } else if (view === 'week') {
    n = Math.round((fromIso(a).getTime() - fromIso(headerBounds('week', today, weekStartsOn)[0]).getTime()) / (7 * 864e5));
    if (n === 1) return t('calendar.header.relNextWeek');
    if (n === -1) return t('calendar.header.relLastWeek');
  } else {
    const S = fromIso(sel);
    const T = fromIso(today);
    n = (S.getFullYear() - T.getFullYear()) * 12 + S.getMonth() - T.getMonth();
    if (n === 1) return t('calendar.header.relNextMonth');
    if (n === -1) return t('calendar.header.relLastMonth');
  }
  const unit = view === 'day' ? 'Days' : view === 'week' ? 'Weeks' : 'Months';
  return t(`calendar.header.${n > 0 ? 'relIn' : 'relAgo'}${unit}`, { count: Math.abs(n) });
}

/** The words of the title that change when the period steps: the new text split in pieces, with `from` set on the pieces that roll. */
export interface RollPiece {
  text: string;
  from?: string;
}
export function rollParts(prev: string, next: string): RollPiece[] {
  let a = prev.split(/(\s+)/);
  let b = next.split(/(\s+)/);
  if (a.length !== b.length) {
    let pre = 0;
    while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
    let suf = 0;
    while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
    a = [...a.slice(0, pre), a.slice(pre, a.length - suf).join(''), ...a.slice(a.length - suf)];
    b = [...b.slice(0, pre), b.slice(pre, b.length - suf).join(''), ...b.slice(b.length - suf)];
  }
  return b.map((text, i) => {
    const from = a[i] ?? '';
    return from === text ? { text } : { text, from };
  });
}

/* ───────────── event counts ───────────── */

export interface HeaderCount {
  shown: number;
  total: number;
  scope: 'today' | 'day' | 'week' | 'month';
}
const inPeriod = (e: CalEvent, a: string, b: string): boolean => e.date <= b && (e.endDate ?? e.date) >= a;
/** How many events are in the period, and how many of them the filters leave. */
export function headerCount(events: readonly CalEvent[], view: WeekView, sel: string, today: string, weekStartsOn: CalendarWeekStart, visible: (category: string) => boolean): HeaderCount {
  const [a, b] = headerBounds(view, sel, weekStartsOn);
  const all = events.filter((e) => inPeriod(e, a, b));
  return { shown: all.filter((e) => visible(e.category)).length, total: all.length, scope: view === 'day' ? (sel === today ? 'today' : 'day') : view };
}
/** Events per category in the period (the chips' counts). */
export function categoryCounts(events: readonly CalEvent[], view: WeekView, sel: string, weekStartsOn: CalendarWeekStart): Record<string, number> {
  const [a, b] = headerBounds(view, sel, weekStartsOn);
  const out: Record<string, number> = {};
  for (const e of events) if (inPeriod(e, a, b)) out[e.category] = (out[e.category] ?? 0) + 1;
  return out;
}

/* ───────────── day bars ───────────── */

export interface DayBarSeg {
  id: string;
  category: string;
  /** Width in px: 4 px an hour, at least 2, the whole bar at most 30. */
  width: number;
  past: boolean;
  dim: boolean;
}
/** One segment per event of a day, as long as the event (the bar under a date). */
export function headerDayBar(events: readonly CalEvent[], iso: string, now: CalNow, visible: (category: string) => boolean): DayBarSeg[] {
  const raw = dayEvents(events, iso).map((e) => ({ e, w: Math.max(2, ((evEnd(e) - evStart(e)) / 60) * 4) }));
  const total = raw.reduce((s, r) => s + r.w, 0);
  const k = total > 30 ? 30 / total : 1;
  return raw.map(({ e, w }) => ({
    id: e.id,
    category: e.category,
    width: Math.round(w * k * 10) / 10,
    past: e.date < now.day || (e.date === now.day && evEnd(e) <= now.minutes),
    dim: !visible(e.category),
  }));
}
/** Timed events on a day. */
export const dayEventCount = (events: readonly CalEvent[], iso: string): number => dayEvents(events, iso).length;

/* ───────────── the ruler ───────────── */

export interface RulerCell {
  iso: string;
  /** Number of the day, or the month's short name. */
  label: string;
  /** The month's first letter (the narrow form). */
  initial: string;
  /** The weekday's initial over a day. */
  weekday: string;
  major: boolean;
  today: boolean;
  selected: boolean;
  inPeriod: boolean;
  off: boolean;
}
export interface RulerModel {
  kind: 'days' | 'months';
  cells: RulerCell[];
  /** First and last column of the band (0-based), or null when none is drawn. */
  band: { from: number; to: number; fadeLeft: boolean; fadeRight: boolean } | null;
  key: string;
  now: number;
  max: number;
}
/** The month as a row of days (a row of months in the month view), with the period lit. */
export function rulerModel(view: WeekView, sel: string, today: string, weekStartsOn: CalendarWeekStart, daysOff: readonly number[], locale = 'en'): RulerModel {
  const S = fromIso(sel);
  const y = S.getFullYear();
  const m = S.getMonth();
  const T = fromIso(today);
  const [pa, pb] = headerBounds(view, sel, weekStartsOn);
  const narrow = weekdayNames(locale, 0).map((w) => w.narrow);
  let cells: RulerCell[];
  const kind: 'days' | 'months' = view === 'month' ? 'months' : 'days';
  if (kind === 'months') {
    cells = Array.from({ length: 12 }, (_, i) => {
      const label = monthShort(new Date(y, i, 1), locale);
      return { iso: clampDay(y, i, S.getDate()), label, initial: label.slice(0, 1), weekday: '', major: true, today: y === T.getFullYear() && i === T.getMonth(), selected: i === m, inPeriod: i === m, off: false };
    });
  } else {
    const n = daysIn(y, m);
    cells = Array.from({ length: n }, (_, i) => {
      const iso = toIso(new Date(y, m, i + 1));
      const dow = new Date(y, m, i + 1).getDay();
      return { iso, label: String(i + 1), initial: String(i + 1), weekday: narrow[dow] ?? '', major: i % 7 === 0, today: iso === today, selected: iso === sel, inPeriod: iso >= pa && iso <= pb, off: daysOff.includes(dow) };
    });
  }
  const lit = cells.map((c, i) => (c.inPeriod ? i : -1)).filter((i) => i >= 0);
  const showBand = !(kind === 'days' && (view === 'month' || view === 'day')) && lit.length > 0;
  const first = cells[0] as RulerCell;
  const last = cells[cells.length - 1] as RulerCell;
  const band = showBand ? { from: lit[0] as number, to: lit[lit.length - 1] as number, fadeLeft: kind === 'days' && pa < first.iso, fadeRight: kind === 'days' && pb > last.iso } : null;
  const at = cells.findIndex((c) => c.selected);
  return { kind, cells, band, key: `${kind}-${y}-${m}`, now: at < 0 ? 1 : at + 1, max: cells.length };
}
/** The day a click or drag on the ruler picks, or null when it changes nothing. */
export function rulerTake(view: WeekView, sel: string, iso: string, weekStartsOn: CalendarWeekStart, strip: boolean): string | null {
  if (iso === sel) return null;
  if (view === 'month') return iso;
  const [a, b] = headerBounds(view, sel, weekStartsOn);
  if (view === 'day' || iso < a || iso > b || strip) return iso;
  return null;
}

/* ───────────── search ───────────── */

/** The events matching a search, nearest to the picked day first. */
export function headerHits(events: readonly CalEvent[], query: string, sel: string, visible: (category: string) => boolean, limit = 6): CalEvent[] {
  const s = query.trim().toLowerCase();
  if (!s) return [];
  const gap = (e: CalEvent) => Math.abs(fromIso(e.date).getTime() - fromIso(sel).getTime());
  return events
    .filter((e) => e.title.toLowerCase().includes(s) && visible(e.category))
    .sort((a, b) => gap(a) - gap(b) || a.date.localeCompare(b.date))
    .slice(0, limit);
}
/** The title split around the first match: [before, match, after]. */
export function markMatch(title: string, query: string): [string, string, string] {
  const s = query.trim().toLowerCase();
  const i = s ? title.toLowerCase().indexOf(s) : -1;
  return i < 0 ? [title, '', ''] : [title.slice(0, i), title.slice(i, i + s.length), title.slice(i + s.length)];
}

/** The day the date tile shows: the picked day in the day view, today when the period holds it, else the period's first day. */
export function tileDay(view: WeekView, sel: string, today: string, weekStartsOn: CalendarWeekStart): string {
  const [a, b] = headerBounds(view, sel, weekStartsOn);
  if (view === 'day') return sel;
  return today >= a && today <= b ? today : a;
}
