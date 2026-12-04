/**
 * Calendar (scheduler) helpers, shared by the React and Vue `Calendar`.
 *
 * Calendar, DatePicker and RangePicker share this day/month arithmetic
 * (local time, weeks starting on `weekStartsOn`), so they agree on which
 * days a month grid shows.
 */

export type CalendarView = 'day' | 'week' | 'month';
export type CalendarWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Figma "Application" axis of the Calendar Items sets. */
export type CalendarApplication = 'neutral' | 'brand' | 'purple' | 'success' | 'warning' | 'error';

/** One scheduled event. `start`/`end` are local `Date`s; `end` is exclusive. */
export interface CalendarEventData {
  id: string;
  title: string;
  /** Shorter title for narrow chips (e.g. "Standup" for "Engineering standup"). Month chips always use it. */
  shortTitle?: string;
  start: Date;
  end: Date;
  /** Colour family (Figma "Application"). Default `brand`. */
  application?: CalendarApplication;
  /** Second line (Figma "Sub Title"). */
  description?: string;
  /** Short trailing label (Figma "Caption", e.g. "Cap."). */
  caption?: string;
  /** Location tag + map (Calendar Items v1 Type=v4). */
  location?: string;
  /** Image behind the location tag (Calendar Items v1 Type=v4). */
  imageSrc?: string;
  /** Glyph of the event's icon container: an `@orvain/icons` name or icon
   *  definition (`IconSource`; typed loosely here because utils does not depend
   *  on the icon package). Omitted, the chip keeps Figma's default `car-01`. */
  icon?: string | object;
  disabled?: boolean;
}

/** A timed event placed on the day/week grid. Units: hours and day columns. */
export interface CalendarPlacedEvent {
  event: CalendarEventData;
  /** First day column (0-based) the event covers in the visible range. */
  dayIndex: number;
  /** Number of day columns it spans (≥ 1). */
  daySpan: number;
  /** Start, in hours from the grid's `startHour` (clamped to the grid). */
  top: number;
  /** Length in hours (clamped to the grid). */
  height: number;
  /** Lane among events that overlap it (0-based) and total lanes in its cluster. */
  lane: number;
  lanes: number;
}

const DAY_MS = 86_400_000;

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** First day of the month `delta` months away (month navigation). */
export function shiftMonth(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

/** Number of days in `date`'s month. */
export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/** Same day-of-month `delta` months away, clamped to that month's last day (Jan 31 + 1 → Feb 28/29). */
export function addMonthsClamped(date: Date, delta: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + delta, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function startOfWeek(date: Date, weekStartsOn: CalendarWeekStart = 0): Date {
  const d = startOfDay(date);
  return addDays(d, -((d.getDay() - weekStartsOn + 7) % 7));
}

/** Local midnight of `date` in epoch ms: a numeric day key that also orders days. */
export function dayStamp(date: Date): number {
  return startOfDay(date).getTime();
}

/** `a` is an earlier calendar day than `b` (times of day ignored). */
export function isBeforeDay(a: Date, b: Date): boolean {
  return dayStamp(a) < dayStamp(b);
}

/** `date` falls before `min` or after `max` (whole days; either bound optional). */
export function isDayOutOfRange(date: Date, min?: Date | null, max?: Date | null): boolean {
  const t = dayStamp(date);
  return (!!min && t < dayStamp(min)) || (!!max && t > dayStamp(max));
}

/** `date` moved inside `[min, max]` (whole days; a clamped result is that bound's midnight). */
export function clampDay(date: Date, min?: Date | null, max?: Date | null): Date {
  if (min && isBeforeDay(date, min)) return startOfDay(min);
  if (max && isBeforeDay(max, date)) return startOfDay(max);
  return date;
}

/** Stable `YYYY-M-D` key for a local day. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** Days shown by a view: 1 (day), 7 (week) or the full weeks of the month grid. */
export function visibleDays(date: Date, view: CalendarView, weekStartsOn: CalendarWeekStart = 0): Date[] {
  if (view === 'day') return [startOfDay(date)];
  if (view === 'week') {
    const first = startOfWeek(date, weekStartsOn);
    return Array.from({ length: 7 }, (_, i) => addDays(first, i));
  }
  return buildMonthGrid(date, weekStartsOn).flat();
}

/**
 * Month grid as weeks of 7 days, leading/trailing days from the adjacent
 * months included. `fixedWeeks` always returns 6 weeks, so a picker keeps
 * its height from month to month.
 */
export function buildMonthGrid(
  month: Date,
  weekStartsOn: CalendarWeekStart = 0,
  fixedWeeks = false,
): Date[][] {
  return monthGridCells(month, weekStartsOn, fixedWeeks).map((week) => week.map((cell) => cell.date));
}

/** One day of a month grid. */
export interface MonthGridCell {
  date: Date;
  /** Day of the month (1–31). */
  day: number;
  /** In the grid's own month (not a leading or trailing day). */
  inMonth: boolean;
  /** A day of the following month (after the last day). */
  trailing: boolean;
}

/** `buildMonthGrid` with each day's place in the month, for pickers that style leading and trailing days. */
export function monthGridCells(
  month: Date,
  weekStartsOn: CalendarWeekStart = 0,
  fixedWeeks = false,
): MonthGridCell[][] {
  const first = startOfMonth(month);
  const count = daysInMonth(month);
  const leading = (first.getDay() - weekStartsOn + 7) % 7;
  const total = fixedWeeks ? 42 : Math.ceil((leading + count) / 7) * 7;
  const rows: MonthGridCell[][] = [];
  for (let i = 0; i < total; i += 1) {
    if (i % 7 === 0) rows.push([]);
    const offset = i - leading;
    const date = new Date(month.getFullYear(), month.getMonth(), 1 + offset);
    rows[rows.length - 1]!.push({
      date,
      day: date.getDate(),
      inMonth: offset >= 0 && offset < count,
      trailing: offset >= count,
    });
  }
  return rows;
}

/** Moves `date` one period of `view` forward (`delta` = 1) or back (-1). */
export function shiftCalendarDate(date: Date, view: CalendarView, delta: number): Date {
  if (view === 'day') return addDays(date, delta);
  if (view === 'week') return addDays(date, 7 * delta);
  return addMonthsClamped(date, delta);
}

/** Weekday labels starting on `weekStartsOn` (e.g. "Sun", "Mon"…). */
export function weekdayLabels(
  weekStartsOn: CalendarWeekStart = 0,
  locale = 'en-US',
  weekday: 'short' | 'long' = 'short',
): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday, timeZone: 'UTC' });
  // 2025-08-03 is a Sunday — the same stable anchor DatePicker uses.
  const anchor = Date.UTC(2025, 7, 3);
  return Array.from({ length: 7 }, (_, i) =>
    formatter.format(new Date(anchor + ((i + weekStartsOn) % 7) * DAY_MS)).replace(/\./g, ''),
  );
}

/** "February 2026": month and year, first letter capitalised (fr-FR writes "février 2026"). */
export function formatMonthLabel(date: Date, locale = 'en-US'): string {
  const label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
  return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
}

/** "Aug 03, 2025": a range endpoint in pickers and their fields. */
export function formatShortDate(date: Date, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { month: 'short', day: '2-digit', year: 'numeric' }).format(date);
}

/** "Aug 03, 2025 – Aug 09, 2025", one endpoint alone, or `empty` when neither is set. */
export function formatDateRange(
  start: Date | null | undefined,
  end: Date | null | undefined,
  locale = 'en-US',
  empty = '—',
): string {
  if (start && end) return `${formatShortDate(start, locale)} – ${formatShortDate(end, locale)}`;
  const one = start ?? end;
  return one ? formatShortDate(one, locale) : empty;
}

/**
 * Range picker read-out: "Feb 16, 2026 — Mar 7, 2026" (no zero padding),
 * "Feb 16, 2026 — …" while the end is still open, `empty` when nothing is set.
 */
export function formatRangeReadout(
  start: Date | null | undefined,
  end: Date | null | undefined,
  locale = 'en-US',
  empty = '—',
): string {
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' });
  if (start && end) return `${fmt.format(start)} — ${fmt.format(end)}`;
  const one = start ?? end;
  return one ? `${fmt.format(one)} — …` : empty;
}

/** Both endpoints fall on the same days (a missing endpoint only matches a missing one). */
export function isSameDayRange(
  a: { start: Date | null; end: Date | null },
  b: { start: Date | null; end: Date | null },
): boolean {
  const same = (x: Date | null, y: Date | null) => (x && y ? isSameDay(x, y) : x === y);
  return same(a.start, b.start) && same(a.end, b.end);
}

/**
 * The span of a built-in range preset, ending `today`: `today`, `last-7-days`,
 * `last-30-days`, `last-3-months`, `last-12-months`, `month-to-date`,
 * `year-to-date`. `null` for an id without a fixed span (e.g. `all-time`).
 */
export function rangePresetSpan(id: string, today: Date): { start: Date; end: Date } | null {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  switch (id) {
    case 'today': return { start: end, end };
    case 'last-7-days': return { start: addDays(end, -6), end };
    case 'last-30-days': return { start: addDays(end, -29), end };
    case 'last-3-months': return { start: addMonthsClamped(end, -3), end };
    case 'last-12-months': return { start: addMonthsClamped(end, -12), end };
    case 'month-to-date': return { start: startOfMonth(end), end };
    case 'year-to-date': return { start: new Date(end.getFullYear(), 0, 1), end };
    default: return null;
  }
}

/** Nav bar title per view: "April 26, 2026" · "Apr 20 - 26, 2026" · "April 2026". */
export function formatCalendarTitle(
  date: Date,
  view: CalendarView,
  locale = 'en-US',
  weekStartsOn: CalendarWeekStart = 0,
): string {
  if (view === 'day') {
    return new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
  }
  if (view === 'month') {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
  }
  const first = startOfWeek(date, weekStartsOn);
  const last = addDays(first, 6);
  const short = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' });
  const lastLabel =
    first.getMonth() === last.getMonth()
      ? String(last.getDate())
      : short.format(last);
  return `${short.format(first)} - ${lastLabel}, ${last.getFullYear()}`;
}

/** Hour-gutter label: "7am", "12pm" (Figma Time Item text). */
export function formatHourLabel(hour: number, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric' })
    .format(new Date(2025, 0, 1, hour))
    .replace(/\s/g, '')
    .toLowerCase();
}

/** Clock label: "11:32 AM". */
export function formatTimeLabel(date: Date, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(date);
}

/** "9:00 AM – 10:30 AM" for an event (same-day), with dates when it spans days. */
export function formatEventTimeRange(event: Pick<CalendarEventData, 'start' | 'end'>, locale = 'en-US'): string {
  if (isSameDay(event.start, new Date(event.end.getTime() - 1))) {
    return `${formatTimeLabel(event.start, locale)} – ${formatTimeLabel(event.end, locale)}`;
  }
  const full = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${full.format(event.start)} – ${full.format(event.end)}`;
}

/** Events that touch the local day `day` (end exclusive), in start order. */
export function eventsOnDay(events: readonly CalendarEventData[], day: Date): CalendarEventData[] {
  const from = startOfDay(day).getTime();
  const to = addDays(day, 1).getTime();
  return events
    .filter((e) => e.start.getTime() < to && e.end.getTime() > from)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

const hoursIntoDay = (date: Date) => date.getHours() + date.getMinutes() / 60;

/**
 * Places timed events on a day/week grid of `days`, from `startHour` to
 * `endHour`. An event that crosses midnight inside the range spans several
 * day columns (one chip, as the Figma weekly view draws it) and keeps its
 * start time as its row. Overlapping events (same columns and times) share
 * the width in lanes.
 */
export function layoutTimedEvents(
  events: readonly CalendarEventData[],
  days: readonly Date[],
  startHour = 0,
  endHour = 24,
  minHours = 0,
): CalendarPlacedEvent[] {
  if (days.length === 0) return [];
  const rangeStart = startOfDay(days[0]!).getTime();
  const rangeEnd = addDays(days[days.length - 1]!, 1).getTime();
  const span = endHour - startHour;

  const placed: CalendarPlacedEvent[] = [];
  for (const event of events) {
    const s = event.start.getTime();
    const e = event.end.getTime();
    if (e <= rangeStart || s >= rangeEnd) continue;
    const firstDay = s < rangeStart ? days[0]! : startOfDay(event.start);
    const lastDay = e > rangeEnd ? days[days.length - 1]! : startOfDay(new Date(e - 1));
    const dayIndex = Math.round((firstDay.getTime() - rangeStart) / DAY_MS);
    const daySpan = Math.round((lastDay.getTime() - firstDay.getTime()) / DAY_MS) + 1;
    const multiDay = daySpan > 1;
    const from = s < rangeStart ? 0 : hoursIntoDay(event.start);
    // A multi-day chip keeps its time-of-day length when the end time is later
    // in the day than the start (website week view: a 3pm–7pm event repeated
    // across the week is one 4-hour band); overnight spans stay one hour.
    const endHours = hoursIntoDay(new Date(e)) || 24;
    const to = multiDay ? (endHours > from ? endHours : from + 1) : endHours;
    const top = Math.min(Math.max(from - startHour, 0), span);
    const bottom = Math.min(Math.max(to - startHour, 0), span);
    placed.push({
      event,
      dayIndex,
      daySpan,
      top,
      height: Math.max(bottom - top, minHours),
      lane: 0,
      lanes: 1,
    });
  }

  placed.sort((a, b) => a.top - b.top || b.height - a.height || a.dayIndex - b.dayIndex);

  // Greedy lanes within clusters of mutually overlapping events.
  const overlaps = (a: CalendarPlacedEvent, b: CalendarPlacedEvent) =>
    a.dayIndex < b.dayIndex + b.daySpan &&
    b.dayIndex < a.dayIndex + a.daySpan &&
    a.top < b.top + b.height &&
    b.top < a.top + a.height;

  const clusters: CalendarPlacedEvent[][] = [];
  for (const item of placed) {
    const cluster = clusters.find((c) => c.some((other) => overlaps(item, other)));
    if (cluster) cluster.push(item);
    else clusters.push([item]);
  }
  for (const cluster of clusters) {
    const laneEnds: CalendarPlacedEvent[][] = [];
    for (const item of cluster) {
      let lane = laneEnds.findIndex((laneItems) => laneItems.every((o) => !overlaps(o, item)));
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push([]);
      }
      laneEnds[lane]!.push(item);
      item.lane = lane;
    }
    for (const item of cluster) item.lanes = laneEnds.length;
  }
  return placed;
}

/**
 * Day view rows: events whose times overlap the first event of a row share that row
 * (side by side, anchored at the row's start); the rest start new rows. Input in any order.
 */
export function groupEventRows(placed: readonly CalendarPlacedEvent[]): CalendarPlacedEvent[][] {
  const sorted = [...placed].sort((a, b) => a.top - b.top || b.height - a.height);
  const rows: CalendarPlacedEvent[][] = [];
  for (const item of sorted) {
    const row = rows[rows.length - 1];
    const lead = row?.[0];
    if (row && lead && item.top < lead.top + lead.height) row.push(item);
    else rows.push([item]);
  }
  return rows;
}

/** True when `now` falls inside the period `view` shows around `date` (day, week or month). */
export function isCurrentPeriod(
  date: Date,
  now: Date,
  view: CalendarView,
  weekStartsOn: CalendarWeekStart = 0,
): boolean {
  if (view === 'day') return isSameDay(date, now);
  if (view === 'month') return isSameMonth(date, now);
  return isSameDay(startOfWeek(date, weekStartsOn), startOfWeek(now, weekStartsOn));
}
