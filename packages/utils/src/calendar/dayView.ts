/**
 * The day calendars' view model: the folded day (a spine with the events as strokes to scale, empty
 * stretches folded into one "Free" line, a week tray above) and the day's chrome (count line, the
 * inspector's pick). No framework and no markup: React and Vue render this and only add the clicks.
 * The time grid itself (Day · Refined, the inspector's left side) is the week grid in its day view
 * (`gridModel` in ./weekView).
 */
import {
  addIsoDays,
  allDayCount,
  allDayOn,
  bookedMinutes,
  clockCompact,
  dayEvents,
  durationLabel,
  evEnd,
  evLastDay,
  evStart,
  fromIso,
  hourMinute,
  isDone,
  isHappening,
  longDay,
  matchesQuery,
  midDay,
  rangeLabel,
  weekdayNames,
  type CalEvent,
  type CalNow,
} from './model';
import type { CalendarWeekStart } from './grid';
import { bucketOf, dayBar, weekDaysOf, type GridHeader, type GridSpan, type WeekBucket, type WeekT } from './weekView';

/** Minutes a free stretch must last to fold; shorter ones stay a quiet gap. */
const FOLD_MIN = 45;

/** A day has 1440 minutes; a free stretch is clamped to it so odd times cannot build huge tick lists. */
const DAY_MINUTES = 1440;
/** Most gutter ticks one free stretch can carry (a day has at most 24 hours). */
const MAX_FOLD_TICKS = 48;

/** px per minute of the folded day's spine (and of an unfolded free stretch). */
const foldScale = (bucket: WeekBucket): number => (bucket === 'p' ? 0.9 : 1.1);

export interface DayInput {
  events: readonly CalEvent[];
  now: CalNow;
  sel: string;
  width: number;
  query: string;
  draft: { iso: string; start: number; end: number } | null;
  weekStartsOn: CalendarWeekStart;
  locale: string;
  daysOff: readonly number[];
  t: WeekT;
  /** Keys (`iso:start`) of the free stretches that are unfolded. */
  unfolded: ReadonlySet<string>;
  openId?: string | null;
}

export interface FoldTrayDay {
  iso: string;
  over: string;
  num: number;
  today: boolean;
  off: boolean;
  sel: boolean;
  label: string;
  bar: NonNullable<GridHeader['bar']>;
}

export type FoldRow =
  | { kind: 'gap'; key: string; start: number; end: number; height: number }
  | {
      kind: 'free';
      key: string;
      start: number;
      end: number;
      len: number;
      open: boolean;
      /** Where a booked draft would start, and how long it may be, or null when the stretch is in the past. */
      book: { start: number; len: number } | null;
      /** The gutter label of the stretch's start. */
      at: string;
      text: string;
      bookLabel: string;
      foldLabel: string;
      scaleH: number;
      ticks: { top: number; label: string; minutes: number }[];
    }
  | {
      kind: 'event';
      key: string;
      event: CalEvent;
      start: number;
      end: number;
      segH: number;
      lane2: boolean;
      past: boolean;
      dim: boolean;
      open: boolean;
      now: boolean;
      /** Gutter label (empty on the second lane of a clash). */
      at: string;
      range: string;
      overlaps: string | null;
      label: string;
    }
  | { kind: 'draft'; key: string; start: number; end: number; segH: number; at: string };

export interface FoldModel {
  bucket: WeekBucket;
  /** px per minute. */
  k: number;
  tray: FoldTrayDay[];
  alls: (GridSpan & { range: string })[];
  /** The gutter label of the all-day row. */
  allLabel: string;
  rows: FoldRow[];
  empty: string | null;
  ariaLabel: string;
  trayLabel: string;
  /** Does the Now line cross the day. */
  today: boolean;
}

/** The gutter label of a time on the spine: whole hours compact, other times as h:mm on a phone. */
const spineLabel = (m: number, bucket: WeekBucket): string => (bucket === 'p' && m % 60 ? hourMinute(m) : clockCompact(m));

export function foldModel(i: DayInput): FoldModel {
  const { now, sel, locale, t } = i;
  const bucket = bucketOf(i.width);
  const k = foldScale(bucket);
  const names = weekdayNames(locale, 0);
  const match = (e: CalEvent) => matchesQuery(e, i.query);
  const week = weekDaysOf(sel, 'week', i.weekStartsOn);

  const tray: FoldTrayDay[] = week.map((iso) => {
    const d = fromIso(iso);
    const name = names[d.getDay()] as { long: string; short: string; narrow: string };
    const off = i.daysOff.includes(d.getDay());
    const count = dayEvents(i.events, iso).length;
    return {
      iso,
      over: bucket === 'p' ? name.narrow : name.short,
      num: d.getDate(),
      today: iso === now.day,
      off,
      sel: iso === sel,
      label: `${longDay(d, locale)}${iso === now.day ? `, ${t('calendar.week.todaySuffix')}` : ''}${off ? `, ${t('calendar.week.dayOff')}` : ''}, ${t('calendar.week.eventsCount', { count })}`,
      bar: dayBar(i.events, iso, now, bucket, t),
    };
  });

  const alls = allDayOn(i.events, sel)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : evLastDay(b) < evLastDay(a) ? -1 : 1))
    .map((a) => {
      const n = allDayCount(a);
      return {
        event: a,
        colStart: 0,
        colEnd: 0,
        mt: 0,
        cl: false,
        cr: false,
        past: isDone(a, now),
        dim: !match(a),
        tm: n > 1 ? t('calendar.month.days', { count: n }) : t('calendar.week.allDay'),
        range: '',
        label: `${a.title}, ${t('calendar.week.allDay').toLowerCase()}`,
      };
    });

  const list = dayEvents(i.events, sel);
  const items: { ev?: CalEvent; s: number; e: number }[] = list.map((ev) => ({ ev, s: evStart(ev), e: evEnd(ev) }));
  if (i.draft?.iso === sel) items.push({ s: i.draft.start, e: i.draft.end });
  items.sort((a, b) => a.s - b.s || b.e - a.e);

  const rows: FoldRow[] = [];
  let cur = Math.min(8 * 60, items.length ? (items[0] as { s: number }).s : 8 * 60);
  const end = Math.max(18 * 60, ...items.map((x) => x.e));
  let prevEnd = -1;
  const gap = (rawA: number, rawB: number) => {
    const a = Math.min(DAY_MINUTES, Math.max(0, rawA));
    const b = Math.min(DAY_MINUTES, Math.max(0, rawB));
    const len = b - a;
    if (len <= 0) return;
    if (len < FOLD_MIN) {
      rows.push({ kind: 'gap', key: `g${a}`, start: a, end: b, height: Math.max(10, len * k * 0.5) });
      return;
    }
    const key = `${sel}:${a}`;
    const canBook = sel >= now.day && !(sel === now.day && b <= now.minutes);
    const from = Math.max(a, sel === now.day ? Math.ceil(now.minutes / 15) * 15 : a);
    const ticks: { top: number; label: string; minutes: number }[] = [];
    for (let m = Math.ceil((a + 1) / 60) * 60; m < b && ticks.length < MAX_FOLD_TICKS; m += 60) {
      const y = (m - a) * k;
      if (y < 16 || (b - m) * k < 10) continue;
      ticks.push({ top: y, label: clockCompact(m), minutes: m });
    }
    rows.push({
      kind: 'free',
      key,
      start: a,
      end: b,
      len,
      open: i.unfolded.has(key),
      book: canBook ? { start: from, len: b - from } : null,
      at: spineLabel(a, bucket),
      text: t('calendar.day.free', { duration: durationLabel(len) }),
      bookLabel: t('calendar.week.bookFree', { duration: durationLabel(len), time: clockCompact(a) }),
      foldLabel: t(i.unfolded.has(key) ? 'calendar.day.fold' : 'calendar.day.unfold', { duration: durationLabel(len) }),
      scaleH: len * k,
      ticks,
    });
  };
  for (const it of items) {
    const lane2 = it.s < prevEnd;
    if (!lane2) gap(cur, it.s);
    const segH = Math.max(6, (it.e - it.s) * k);
    if (!it.ev) {
      rows.push({ kind: 'draft', key: 'draft', start: it.s, end: it.e, segH, at: spineLabel(it.s, bucket) });
    } else {
      const ev = it.ev;
      const clash = list.filter((o) => o !== ev && evStart(o) < evEnd(ev) && evStart(ev) < evEnd(o));
      const overlaps = clash[0] ? t('calendar.day.overlaps', { title: clash[0].title }) : null;
      rows.push({
        kind: 'event',
        key: ev.id,
        event: ev,
        start: it.s,
        end: it.e,
        segH,
        lane2,
        past: isDone(ev, now),
        dim: !match(ev),
        open: i.openId === ev.id,
        now: isHappening(ev, now),
        at: lane2 ? '' : spineLabel(it.s, bucket),
        range: rangeLabel(it.s, it.e),
        overlaps,
        label: `${t('calendar.month.eventAria', { title: ev.title, range: rangeLabel(it.s, it.e) })}${overlaps ? `, ${overlaps.toLowerCase()}` : ''}${isHappening(ev, now) ? `, ${t('calendar.month.happeningNow')}` : ''}`,
      });
    }
    cur = Math.max(cur, it.e);
    prevEnd = Math.max(prevEnd, it.e);
  }
  gap(cur, end);

  return {
    bucket,
    k,
    tray,
    alls,
    allLabel: t('calendar.week.allDay'),
    rows,
    empty: !items.length && !alls.length ? t(i.daysOff.includes(fromIso(sel).getDay()) ? 'calendar.week.dayOffSentence' : 'calendar.day.clearDay') : null,
    ariaLabel: t('calendar.day.agenda', { day: longDay(fromIso(sel), locale) }),
    trayLabel: t('calendar.day.trayLabel'),
    today: sel === now.day,
  };
}

/** The "n events today · 2 h booked" line under the title, for the day calendars' day view. */
export function dayCount(events: readonly CalEvent[], sel: string, now: CalNow, locale: string, t: WeekT): string {
  const timed = dayEvents(events, sel);
  const n = timed.length + allDayOn(events, sel).length;
  const day = midDay(fromIso(sel), locale);
  const today = sel === now.day;
  const head = n === 0 ? t(today ? 'calendar.day.nothingToday' : 'calendar.day.nothingOn', { day }) : n === 1 ? t(today ? 'calendar.day.oneToday' : 'calendar.day.oneOn', { day }) : t(today ? 'calendar.week.eventsThisDay' : 'calendar.day.eventsOn', { count: n, day });
  return timed.length ? `${head} · ${t('calendar.week.bookedFor', { duration: durationLabel(bookedWithin(timed)) })}` : head;
}

/** Booked minutes between 8 am and 6 pm, as the day bars count them. */
const bookedWithin = (list: readonly CalEvent[]): number => bookedMinutes(list.filter((e) => evEnd(e) > 8 * 60 && evStart(e) < 18 * 60));

/** The event the inspector shows: the kept pick if it is still on the day, else what is happening, the next one, the first, an all-day. */
export function inspectorPick(events: readonly CalEvent[], sel: string, now: CalNow, kept: string | null): CalEvent | null {
  const cur = kept ? events.find((e) => e.id === kept) : undefined;
  if (cur && (cur.allDay ? cur.date <= sel && sel <= evLastDay(cur) : cur.date === sel)) return cur;
  const list = dayEvents(events, sel);
  const hit = sel === now.day ? (list.find((e) => isHappening(e, now)) ?? list.find((e) => evStart(e) >= now.minutes)) : undefined;
  return hit ?? list[0] ?? allDayOn(events, sel)[0] ?? null;
}

/** The previous and next day inside the tray's week for Home, End and the arrows. */
export const trayStep = (sel: string, key: string, week: readonly string[]): string | null => {
  const first = week[0] as string;
  const last = week[week.length - 1] as string;
  if (key === 'Home') return first;
  if (key === 'End') return last;
  const d = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
  if (!d) return null;
  const next = addIsoDays(sel, d);
  return next < first ? first : next > last ? last : next;
};
