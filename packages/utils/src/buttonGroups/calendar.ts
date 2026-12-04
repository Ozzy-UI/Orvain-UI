/**
 * The calendar behind the Button group "Split" block: a three-day week, a day and a
 * month of the same events, and the "first free slot" a new item lands in. Maths and
 * demo data only; the React and Vue views draw the grid.
 */

export type BgCalKind = 'b' | 'g' | 'v' | 'n';
export type BgCalRange = 'day' | 'week' | 'month';
export type BgCreateKind = 'event' | 'task' | 'reminder';

export interface BgCalEvent {
  id: string;
  /** Column in the week view: 0 to 2. */
  day: number;
  /** Minutes from midnight. */
  start: number;
  end: number;
  title: string;
  kind: BgCalKind;
  place?: string;
  /** Initials of the people on it. */
  people?: string[];
  /** Added by the split button in this session (it animates in once). */
  fresh?: boolean;
  created?: BgCreateKind;
}

/** The visible hours (9 am to 1 pm), today's column, and the clock in the demo. */
export const BG_CAL = {
  start: 540,
  end: 780,
  today: 1,
  now: 640,
  columns: [0, 1, 2],
  weekBase: 45,
} as const;

export const BG_HOURS = ['9 am', '10 am', '11 am', '12 pm', '1 pm'] as const;
const BG_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;
const BG_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export interface BgCreateSpec {
  title: string;
  noun: string;
  icon: 'calendar' | 'check' | 'clock';
  kind: BgCalKind;
  key: string;
  minutes: number;
}
export const BG_CREATE: Record<BgCreateKind, BgCreateSpec> = {
  event: { title: 'New event', noun: 'Event', icon: 'calendar', kind: 'b', key: 'e', minutes: 60 },
  task: { title: 'New task', noun: 'Task', icon: 'check', kind: 'g', key: 't', minutes: 30 },
  reminder: {
    title: 'New reminder',
    noun: 'Reminder',
    icon: 'clock',
    kind: 'v',
    key: 'r',
    minutes: 15,
  },
};

/** The date of a column in a week: week 0 starts on Thursday 5 November 2026. */
export function bgCalDate(week: number, day: number): Date {
  return new Date(2026, 10, 5 + week * 7 + day);
}

/** "9:30" for 570 minutes. */
export function bgClock(minutes: number): string {
  return `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`;
}

export function bgDayLabel(date: Date): string {
  return `${BG_WEEKDAYS[date.getDay()]} ${date.getDate()}`;
}

export const bgIsWeekend = (date: Date): boolean => date.getDay() % 6 === 0;

let seq = 0;
const ev = (e: Omit<BgCalEvent, 'id'>): BgCalEvent => ({ id: `bg-ev-${++seq}`, ...e });

/** The week's own events (a stable set per week; `long` lengthens the titles). */
function bgCalSeed(week: number, long = false): BgCalEvent[] {
  seq = week * 100 + 1000;
  const list: BgCalEvent[] = [
    ev({ day: 0, start: 660, end: 675, title: 'Standup', kind: 'b', place: 'Huddle' }),
    ev({ day: 1, start: 660, end: 675, title: 'Standup', kind: 'b', place: 'Huddle' }),
  ];
  if (week === 0) {
    list.push(
      ev({
        day: 0,
        start: 570,
        end: 660,
        title: 'Focus time',
        kind: 'n',
        place: 'Notifications paused',
      }),
      ev({
        day: 1,
        start: 540,
        end: 600,
        title: long ? 'Design review with the platform team' : 'Design review',
        kind: 'b',
        place: 'Room 4B',
        people: ['MK', 'JS', 'AL'],
      }),
      ev({ day: 1, start: 690, end: 735, title: '1:1 with Mia', kind: 'v', place: 'Video call' }),
      ev({
        day: 2,
        start: 600,
        end: 660,
        title: 'Run with Sam',
        kind: 'g',
        place: 'Victoria Park',
      }),
    );
  } else {
    list.push(
      ev({
        day: 0,
        start: 540,
        end: 630,
        title: 'Focus time',
        kind: 'n',
        place: 'Notifications paused',
      }),
      week > 0
        ? ev({
            day: 1,
            start: 600,
            end: 690,
            title: 'Sprint planning',
            kind: 'v',
            place: 'Room 2A',
          })
        : ev({ day: 1, start: 540, end: 600, title: 'Roadmap sync', kind: 'b', place: 'Room 4B' }),
    );
  }
  return list;
}

/** Seed plus what the split button added in this week. */
export function bgCalItems(
  week: number,
  made: readonly (BgCalEvent & { week: number })[],
  long = false,
): BgCalEvent[] {
  return bgCalSeed(week, long).concat(made.filter((m) => m.week === week));
}

/** The columns a range shows. */
export const bgCalColumns = (range: BgCalRange): readonly number[] =>
  range === 'day' ? [BG_CAL.today] : BG_CAL.columns;

/** The first free half hour (day by day) a new item of `minutes` fits; null when the week is full. */
export function bgCalFreeSlot(
  events: readonly BgCalEvent[],
  columns: readonly number[],
  minutes: number,
): { day: number; start: number } | null {
  for (const day of columns) {
    for (let start = BG_CAL.start; start + minutes <= BG_CAL.end; start += 30) {
      if (!events.some((e) => e.day === day && e.start < start + minutes && start < e.end))
        return { day, start };
    }
  }
  return null;
}

export const bgCalWeekdayShort = (date: Date): string => BG_WEEKDAYS[date.getDay()]!.slice(0, 3);

/** The heading over the calendar. A narrow dash is drawn by the view (the en dash in `–`). */
export function bgCalTitle(range: BgCalRange, week: number): { text: string; dash: boolean } {
  if (range === 'month') return { text: 'November 2026', dash: false };
  if (range === 'day') {
    const d = bgCalDate(week, BG_CAL.today);
    return {
      text: `${BG_WEEKDAYS[d.getDay()]}, ${d.getDate()} ${BG_MONTHS[d.getMonth()]}`,
      dash: false,
    };
  }
  const a = bgCalDate(week, -3);
  const b = bgCalDate(week, 3);
  return a.getMonth() === b.getMonth()
    ? { text: `${a.getDate()}–${b.getDate()} ${BG_MONTHS[a.getMonth()]} 2026`, dash: true }
    : {
        text: `${a.getDate()} ${BG_MONTHS[a.getMonth()]!.slice(0, 3)} – ${b.getDate()} ${BG_MONTHS[b.getMonth()]!.slice(0, 3)} 2026`,
        dash: true,
      };
}

export function bgCalSubtitle(
  range: BgCalRange,
  week: number,
  made: readonly (BgCalEvent & { week: number })[],
  long = false,
): string {
  if (range === 'month') {
    let n = 0;
    for (let w = -2; w <= 2; w++) n += bgCalItems(w, made, long).length;
    return `30 days · ${n} items`;
  }
  const items = bgCalItems(week, made, long);
  const n = range === 'day' ? items.filter((e) => e.day === BG_CAL.today).length : items.length;
  return `Week ${BG_CAL.weekBase + week} · ${n} ${n === 1 ? 'item' : 'items'}`;
}

/** The accessible name of an event button. */
export function bgCalEventLabel(e: BgCalEvent, date: Date): string {
  return `${e.title}, ${bgDayLabel(date)}, ${bgClock(e.start)} to ${bgClock(e.end)}${e.place ? `, ${e.place}` : ''}`;
}

export interface BgMonthCell {
  date: Date;
  key: string;
  out: boolean;
  today: boolean;
  weekend: boolean;
  kinds: BgCalKind[];
  count: number;
  label: string;
}

/** Six weeks from Monday 26 October, with the kinds of event that fall on each day. */
export function bgCalMonth(
  made: readonly (BgCalEvent & { week: number })[],
  long = false,
): BgMonthCell[] {
  const byDay = new Map<string, BgCalKind[]>();
  for (let w = -2; w <= 2; w++) {
    for (const e of bgCalItems(w, made, long)) {
      const k = bgCalDate(w, e.day).toDateString();
      byDay.set(k, [...(byDay.get(k) ?? []), e.kind]);
    }
  }
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(2026, 9, 26 + i);
    const all = byDay.get(date.toDateString()) ?? [];
    const out = date.getMonth() !== 10;
    const today = !out && date.getDate() === 6;
    return {
      date,
      key: date.toDateString(),
      out,
      today,
      weekend: bgIsWeekend(date),
      kinds: [...new Set(all)].slice(0, 3),
      count: all.length,
      label: `${BG_WEEKDAYS[date.getDay()]} ${date.getDate()} ${BG_MONTHS[date.getMonth()]}${today ? ', today' : ''}${
        all.length ? `, ${all.length} ${all.length === 1 ? 'item' : 'items'}` : ''
      }`,
    };
  });
}

/** Position and height of an event in a column, in minutes from the first visible hour. */
export const bgCalBox = (
  e: BgCalEvent,
): { start: number; length: number; compact: boolean; avatars: boolean } => ({
  start: e.start - BG_CAL.start,
  length: e.end - e.start,
  compact: e.end - e.start < 45,
  avatars: !!e.people && e.end - e.start >= 60,
});

/* ── text formatting toggles (Button group · Toggles) ── */

export type BgFormatStyle = 'b' | 'i' | 'u' | 's';
export type BgFormatAlign = 'L' | 'C' | 'R';
export type BgFormatSize = 'S' | 'M' | 'L';

export function bgFormatSummary(
  styles: readonly BgFormatStyle[],
  align: BgFormatAlign,
  size: BgFormatSize,
): { styles: string; rest: string } {
  const names = { b: 'bold', i: 'italic', u: 'underline', s: 'strikethrough' } as const;
  const s = styles.length ? styles.map((k) => names[k]).join(', ') : 'plain';
  const a = { L: 'left', C: 'centred', R: 'right' }[align];
  const z = { S: 'small', M: 'medium', L: 'large' }[size];
  return { styles: bgCapital(s), rest: ` · ${a} · ${z}` };
}

/* ── the range group (Button group · Refined) ── */

export interface BgRangeInfo {
  key: 'day' | 'week' | 'month' | 'year';
  label: string;
  big: string;
  sub: string;
  dash?: boolean;
}
export const bgRanges = (long = false): BgRangeInfo[] => [
  {
    key: 'day',
    label: 'Day',
    big: long ? 'Saturday, 7 November 2026' : 'Saturday, 7 November',
    sub: 'Today · 3 events',
  },
  {
    key: 'week',
    label: long ? 'Work week' : 'Week',
    big: '2–8 November',
    sub: 'Week 45 · 14 events',
    dash: true,
  },
  { key: 'month', label: 'Month', big: 'November 2026', sub: '30 days · 52 events' },
  { key: 'year', label: 'Year', big: '2026', sub: '612 events' },
];

export interface BgShowInfo {
  key: 'we' | 'ho' | 'de';
  label: string;
  on: boolean;
}
export const bgShowOptions = (long = false): BgShowInfo[] => [
  { key: 'we', label: 'Weekends', on: true },
  { key: 'ho', label: long ? 'Public holidays in the United Kingdom' : 'Holidays', on: true },
  { key: 'de', label: long ? 'Declined events' : 'Declined', on: false },
];

export const bgCapital = (text: string): string =>
  `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
