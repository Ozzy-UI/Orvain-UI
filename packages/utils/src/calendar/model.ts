/**
 * Calendar model shared by the month blocks (and, next, the week and day blocks).
 *
 * Plain data and pure functions, no framework: events are rows
 * (`CalEvent`), every change is a function from events to events, and "now" is
 * a `Date` the caller supplies (or `calendarClock()` supplies from the real
 * clock). Days are `YYYY-MM-DD` strings, times are minutes from midnight, weeks
 * start on `weekStartsOn` (0 = Sunday … 6 = Saturday; the blocks default to Monday, 1).
 */
import { addDays, buildMonthGrid, startOfWeek, type CalendarWeekStart } from './grid';

/** The colour of a category. Each tone has its own icon (the views' `toneGlyph`). */
export type CalTone = 'ink' | 'blue' | 'purple' | 'green' | 'orange' | 'red';

export interface CalCategory {
  id: string;
  /** Shown on chips, in the event popover and in the legend. */
  label: string;
  tone: CalTone;
}

export interface CalPerson {
  /** The initials drawn on the avatar, e.g. "CB". */
  id: string;
  name: string;
  /** Shown after the name when the event has a single person. */
  role?: string;
}

export type CalEventStatus = 'tentative' | 'confirmed';

export interface CalEvent {
  id: string;
  title: string;
  /** `CalCategory.id`. */
  category: string;
  /** First day, `YYYY-MM-DD`. */
  date: string;
  /** Timed event: minutes from midnight. All-day events may leave them out (9:00–17:00 when `busy`). */
  start?: number;
  end?: number;
  /** An all-day event: drawn as a bar across its days instead of a card. */
  allDay?: boolean;
  /** Last day (inclusive) of an all-day event that runs more than one day. */
  endDate?: string;
  /** An all-day event that still counts as booked time on its days (shown on the load bar). */
  busy?: boolean;
  /** `CalPerson.id`s. */
  people?: string[];
  /** A place, or the address of the call. */
  where?: string;
  /** A call link: the event gets a Join button instead of Edit. */
  link?: string;
  status?: CalEventStatus;
  /** A longer note, shown in the event popover. */
  description?: string;
}

export const DAY_START = 8 * 60;
export const DAY_END = 18 * 60;

export const defaultCalCategories: CalCategory[] = [
  { id: 'team', label: 'Team', tone: 'ink' },
  { id: 'design', label: 'Design', tone: 'blue' },
  { id: 'people', label: 'People', tone: 'purple' },
  { id: 'customers', label: 'Customers', tone: 'green' },
  { id: 'releases', label: 'Releases', tone: 'orange' },
  { id: 'incidents', label: 'Incidents', tone: 'red' },
];

/* ───────────── days ───────────── */

const pad = (n: number) => String(n).padStart(2, '0');

/** `2026-04-21` for a local `Date`. */
export const toIso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** The local `Date` (midnight) of a `YYYY-MM-DD` string. */
export const fromIso = (s: string): Date => new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
export const addIsoDays = (s: string, n: number): string => toIso(addDays(fromIso(s), n));
/** Position of a day in its week: 0 for the first day (Monday by default) … 6. */
export const weekdayIndex = (d: Date, weekStartsOn: CalendarWeekStart = 1): number => (d.getDay() - weekStartsOn + 7) % 7;
export const monthStart = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), 1);
/** The weeks of a month's grid, starting on `weekStartsOn` (Monday by default). */
export const monthWeeks = (month: Date, weekStartsOn: CalendarWeekStart = 1): Date[][] => buildMonthGrid(month, weekStartsOn);
/** The seven days of the week that holds `d`. */
export const weekDays = (d: Date, weekStartsOn: CalendarWeekStart = 1): Date[] => {
  const first = startOfWeek(d, weekStartsOn);
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
};
/** The same day number one month on, clamped to the 28th like the grid's own steppers. */
export const stepMonth = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), 28));

/* ───────────── now ───────────── */

export interface CalNow {
  /** `YYYY-MM-DD` of today. */
  day: string;
  /** Minutes from midnight. */
  minutes: number;
  date: Date;
}
export const calNow = (d: Date): CalNow => ({ day: toIso(d), minutes: d.getHours() * 60 + d.getMinutes(), date: d });

/**
 * A clock for the blocks: with a `base` it starts there and runs at real speed
 * (so a demo that pins "now" still counts down); without one it is the real clock.
 */
export function calendarClock(base?: Date | null): () => Date {
  if (!base) return () => new Date();
  const started = Date.now();
  const b = base.getTime();
  return () => new Date(b + (Date.now() - started));
}

/* ───────────── events ───────────── */

export const evStart = (e: CalEvent): number => e.start ?? 9 * 60;
export const evEnd = (e: CalEvent): number => e.end ?? 17 * 60;
export const evLastDay = (e: CalEvent): string => e.endDate ?? e.date;
export const allDayCount = (e: CalEvent): number => Math.round((fromIso(evLastDay(e)).getTime() - fromIso(e.date).getTime()) / 864e5) + 1;

/** Timed events of a day, earliest first. */
export const dayEvents = (events: readonly CalEvent[], iso: string): CalEvent[] =>
  events.filter((e) => !e.allDay && e.date === iso).sort((a, b) => evStart(a) - evStart(b) || evEnd(a) - evEnd(b));
/** All-day events that cover a day. */
export const allDayOn = (events: readonly CalEvent[], iso: string): CalEvent[] =>
  events.filter((e) => e.allDay && e.date <= iso && iso <= evLastDay(e));
export const eventsInMonth = (events: readonly CalEvent[], month: Date): CalEvent[] => {
  const prefix = toIso(month).slice(0, 7);
  return events.filter((e) => e.date.startsWith(prefix));
};

export const isDone = (e: CalEvent, now: CalNow): boolean =>
  e.allDay ? evLastDay(e) < now.day : e.date < now.day || (e.date === now.day && evEnd(e) <= now.minutes);
export const isHappening = (e: CalEvent, now: CalNow): boolean =>
  !e.allDay && e.date === now.day && evStart(e) <= now.minutes && now.minutes < evEnd(e);

export type CalStatusKind = 'done' | 'now' | 'tentative' | 'confirmed';
export const eventStatus = (e: CalEvent, now: CalNow): CalStatusKind | null =>
  isDone(e, now) ? 'done' : isHappening(e, now) ? 'now' : e.status ?? null;

/** Minutes of a day that are booked inside 8 am to 6 pm. `busy` all-day events count at their own hours. */
export function bookedMinutes(events: readonly CalEvent[]): number {
  return events.reduce((sum, e) => sum + Math.max(0, Math.min(evEnd(e), DAY_END) - Math.max(evStart(e), DAY_START)), 0);
}
/** What a day carries on the load bar: its timed events and the `busy` all-day ones. */
export const loadEvents = (events: readonly CalEvent[], iso: string): CalEvent[] => [
  ...allDayOn(events, iso).filter((e) => e.busy),
  ...dayEvents(events, iso),
];
/** 0 to 1, 7 booked hours being a full day. */
export const loadShare = (booked: number): number => Math.min(booked / 420, 1);

/** First start (from 9 am) after which `list` leaves an hour free; at most 5 pm. */
export function firstFreeStart(list: readonly CalEvent[]): number {
  let s = 9 * 60;
  for (const e of list) {
    if (evStart(e) >= s + 60) break;
    s = Math.max(s, evEnd(e));
  }
  return Math.min(s, 17 * 60);
}
const ceil30 = (m: number) => Math.ceil(m / 30) * 30;
/** First free slot of 30 minutes or more from 9 am (from the next half hour on today), or null. */
export function nextFreeStart(iso: string, list: readonly CalEvent[], now: CalNow): number | null {
  let s = iso === now.day ? Math.max(9 * 60, ceil30(now.minutes)) : 9 * 60;
  for (const e of list) {
    if (evEnd(e) <= s) continue;
    if (evStart(e) - s >= 30) return s;
    s = Math.max(s, evEnd(e));
  }
  return s <= 17 * 60 ? s : null;
}

export const matchesQuery = (e: CalEvent, query: string): boolean => !query || e.title.toLowerCase().includes(query.trim().toLowerCase());

/** The next timed event that has not ended (today's first, then later days). */
export function nextUp(events: readonly CalEvent[], now: CalNow, hide?: (e: CalEvent) => boolean): CalEvent | undefined {
  return events
    .filter((e) => !e.allDay && !hide?.(e) && (e.date > now.day || (e.date === now.day && evEnd(e) > now.minutes)))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : evStart(a) - evStart(b)))[0];
}

/* ───────────── changes (events in, events out) ───────────── */

let counter = 0;
const newEventId = (): string => `cal-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export interface NewCalEvent {
  title: string;
  date: string;
  start: number;
  end: number;
  category?: string;
  people?: string[];
}
export function addEvent(events: readonly CalEvent[], input: NewCalEvent, categories: readonly CalCategory[] = defaultCalCategories): { events: CalEvent[]; event: CalEvent } {
  const event: CalEvent = { id: newEventId(), category: input.category ?? categories[1]?.id ?? categories[0]?.id ?? 'team', title: input.title, date: input.date, start: input.start, end: input.end, ...(input.people ? { people: input.people } : {}) };
  return { events: [...events, event], event };
}
export const moveEvent = (events: readonly CalEvent[], id: string, iso: string): CalEvent[] =>
  events.map((e) => {
    if (e.id !== id || e.date === iso) return e;
    if (e.allDay && e.endDate) return { ...e, date: iso, endDate: addIsoDays(iso, allDayCount(e) - 1) };
    return { ...e, date: iso };
  });
export const shiftEvent = (events: readonly CalEvent[], id: string, minutes: number): CalEvent[] =>
  events.map((e) => (e.id === id && !e.allDay ? { ...e, start: evStart(e) + minutes, end: evEnd(e) + minutes } : e));
export const renameEvent = (events: readonly CalEvent[], id: string, title: string): CalEvent[] => events.map((e) => (e.id === id ? { ...e, title } : e));
export const removeEvent = (events: readonly CalEvent[], id: string): { events: CalEvent[]; index: number; event: CalEvent | undefined } => {
  const index = events.findIndex((e) => e.id === id);
  return { events: events.filter((e) => e.id !== id), index, event: events[index] };
};
export const restoreEvent = (events: readonly CalEvent[], event: CalEvent, index: number): CalEvent[] => {
  const next = events.filter((e) => e.id !== event.id);
  next.splice(Math.max(0, Math.min(index, next.length)), 0, event);
  return next;
};
/** A copy of an event: timed ones land in the day's next free slot, all-day ones stay where they are. */
export function duplicateEvent(events: readonly CalEvent[], id: string, now: CalNow): { events: CalEvent[]; copy: CalEvent | undefined } {
  const src = events.find((e) => e.id === id);
  if (!src) return { events: [...events], copy: undefined };
  const len = evEnd(src) - evStart(src);
  const copy: CalEvent = { ...src, id: newEventId() };
  if (!src.allDay) {
    const start = nextFreeStart(src.date, dayEvents(events, src.date), now) ?? evStart(src);
    copy.start = start;
    copy.end = start + len;
  }
  return { events: [...events, copy], copy };
}

/* ───────────── week rows: multi-day bars ───────────── */

export interface CalSpan {
  event: CalEvent;
  /** First column (0 = Monday) the bar covers in this week. */
  col: number;
  /** Columns covered. */
  n: number;
  /** Row of the bar, from 0. */
  lane: number;
  /** The event started in an earlier week / continues into the next. */
  fromLeft: boolean;
  toRight: boolean;
}
/** Lays the week's all-day events out in lanes (first come, longest first). */
export function layoutWeekSpans(events: readonly CalEvent[], week: readonly Date[]): { spans: CalSpan[]; lanes: number } {
  const first = toIso(week[0] as Date);
  const last = toIso(week[6] as Date);
  const list = events.filter((e) => e.allDay && e.date <= last && evLastDay(e) >= first).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : evLastDay(a) < evLastDay(b) ? 1 : -1));
  const ends: number[] = [];
  const spans: CalSpan[] = list.map((event) => {
    const col = Math.max(0, week.findIndex((d) => toIso(d) === (event.date < first ? first : event.date)));
    let c1 = week.findIndex((d) => toIso(d) === (evLastDay(event) > last ? last : evLastDay(event)));
    if (c1 < 0) c1 = 6;
    let lane = ends.findIndex((x) => x < col);
    if (lane < 0) {
      lane = ends.length;
      ends.push(c1);
    } else ends[lane] = c1;
    return { event, col, n: c1 - col + 1, lane, fromLeft: event.date < first, toRight: evLastDay(event) > last };
  });
  return { spans, lanes: ends.length };
}

/* ───────────── names and formats (English; the weekday and month names follow `locale`) ───────────── */

const nameOf = (d: Date, opts: Intl.DateTimeFormatOptions, locale: string) => new Intl.DateTimeFormat(locale, opts).format(d);
export const weekdayName = (d: Date, locale = 'en'): string => nameOf(d, { weekday: 'long' }, locale);
export const weekdayShort = (d: Date, locale = 'en'): string => nameOf(d, { weekday: 'short' }, locale).replace('.', '');
export const monthName = (d: Date, locale = 'en'): string => nameOf(d, { month: 'long' }, locale);
export const monthShort = (d: Date, locale = 'en'): string => nameOf(d, { month: 'short' }, locale).replace('.', '');
/** "Tuesday, 21 April" */
export const longDay = (d: Date, locale = 'en'): string => `${weekdayName(d, locale)}, ${d.getDate()} ${monthName(d, locale)}`;
/** "Tue 21 Apr" */
export const midDay = (d: Date, locale = 'en'): string => `${weekdayShort(d, locale)} ${d.getDate()} ${monthShort(d, locale)}`;
/** The seven weekday names of a row that starts on `weekStartsOn` (Monday by default). */
export const weekdayNames = (locale = 'en', weekStartsOn: CalendarWeekStart = 1): { long: string; short: string; narrow: string }[] =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2026, 0, 4 + ((i + weekStartsOn) % 7)); // 4 January 2026 is a Sunday
    return { long: weekdayName(d, locale), short: weekdayShort(d, locale), narrow: nameOf(d, { weekday: 'narrow' }, locale) };
  });

const h12 = (m: number) => Math.floor(m / 60) % 12 || 12;
export const hourMinute = (m: number): string => `${h12(m)}:${pad(m % 60)}`;
export const meridiem = (m: number): 'am' | 'pm' => (m < 720 ? 'am' : 'pm');
/** "9:30 am" */
export const clockLabel = (m: number): string => `${hourMinute(m)} ${meridiem(m)}`;
/** "9:30am", "9am" */
export const clockCompact = (m: number): string => `${h12(m)}${m % 60 ? `:${pad(m % 60)}` : ''}${meridiem(m)}`;
/** "9:30–11:00 am" or "11:00 am–1:00 pm" */
export const rangeLabel = (s: number, e: number): string => ((s < 720) === (e < 720) ? `${hourMinute(s)}–${hourMinute(e)} ${meridiem(e)}` : `${clockLabel(s)}–${clockLabel(e)}`);
/** "9:30 › 11:00 am" */
export const cardRange = (s: number, e: number): string => ((s < 720) === (e < 720) ? `${hourMinute(s)} › ${hourMinute(e)} ${meridiem(e)}` : `${clockLabel(s)} › ${clockLabel(e)}`);
const hourShort = (m: number) => (m % 60 ? hourMinute(m) : String(h12(m)));
/** The cell's version: whole hours drop ":00" ("10 › 11:30 am", "9 am › 12 pm"). */
export const cardRangeShort = (s: number, e: number): string => ((s < 720) === (e < 720) ? `${hourShort(s)} › ${hourShort(e)} ${meridiem(e)}` : `${hourShort(s)} ${meridiem(s)} › ${hourShort(e)} ${meridiem(e)}`);
/** "1 h 30 min", "2 h", "45 min" */
export const durationLabel = (m: number): string => {
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return h && mm ? `${h} h ${mm} min` : h ? `${h} h` : `${mm} min`;
};
/** "1h 30m" for the small hours label in a cell. */
export const durationShort = (m: number): string => durationLabel(m).replace(' min', 'm').replace(' h', 'h');
/** "Mon 27 – Thu 30 Apr" for a run of days. */
export function dayRangeLabel(e: CalEvent, locale = 'en'): string {
  const a = fromIso(e.date);
  const b = fromIso(evLastDay(e));
  if (evLastDay(e) === e.date) return longDay(a, locale);
  return a.getMonth() === b.getMonth()
    ? `${weekdayShort(a, locale)} ${a.getDate()} – ${weekdayShort(b, locale)} ${b.getDate()} ${monthShort(b, locale)}`
    : `${weekdayShort(a, locale)} ${a.getDate()} ${monthShort(a, locale)} – ${weekdayShort(b, locale)} ${b.getDate()} ${monthShort(b, locale)}`;
}

/**
 * Where a key moves the focus in a month grid: arrows by day and week, Home/End to the week's
 * ends, Page Up/Down by month. `null` for any other key (and for Alt+arrows, which move events).
 */
export function gridKeyTarget(key: string, altKey: boolean, iso: string, weekStartsOn: CalendarWeekStart = 1): Date | null {
  const d = fromIso(iso);
  const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (step[key] != null && !altKey) return addDays(d, step[key] as number);
  if (key === 'Home') return addDays(d, -weekdayIndex(d, weekStartsOn));
  if (key === 'End') return addDays(d, 6 - weekdayIndex(d, weekStartsOn));
  if (key === 'PageUp') return stepMonth(d, -1);
  if (key === 'PageDown') return stepMonth(d, 1);
  return null;
}
