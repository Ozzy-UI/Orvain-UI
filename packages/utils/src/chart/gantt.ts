/**
 * Time scale of a Gantt / roadmap chart. Dates are placed on a plot whose
 * axis counts whole `week`s or calendar `month`s from a start date, so the
 * period columns are equal width and a `ChartFrame` can draw them as an
 * ordinary `[0, units]` value scale. Inside a month the position follows the
 * day (day 16 of a 30-day month is 0.5 of the way across its column).
 */
import { addDays, daysInMonth, startOfDay, startOfWeek, type CalendarWeekStart } from '../calendar';

/** Width of one header column: a `week` or a calendar `month`. */
export type GanttUnit = 'week' | 'month';

/** A day as a `Date` or an ISO `YYYY-MM-DD` string (read as a local day). */
export type GanttDate = Date | string;

const DAY_MS = 86_400_000;
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})/;

/**
 * Local midnight of a `GanttDate`. An ISO `YYYY-MM-DD` string is read as that
 * calendar day in the local zone (not UTC midnight). Returns an invalid Date
 * for unreadable input.
 */
export function parseGanttDate(input: GanttDate): Date {
  if (typeof input === 'string') {
    const m = ISO_DAY.exec(input);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return startOfDay(new Date(input));
  }
  return startOfDay(input);
}

const utcDay = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS;

export interface GanttTimeline {
  unit: GanttUnit;
  /** First day of the first period. */
  start: Date;
  /** Number of periods (the plot's value scale runs `0…units`). */
  units: number;
  /** First day of each period, left to right. */
  periods: Date[];
  /** A day → its position on `0…units` (the start of that day; clamped to the scale by the frame). */
  position(date: Date): number;
}

export interface GanttTimelineOptions {
  unit?: GanttUnit;
  /** First day to show (snapped back to the start of its period). */
  from: Date;
  /** Last day to show, inclusive (its whole period is shown). */
  to: Date;
  /** First day of the week for the `week` unit, 0 = Sunday (default 1, Monday). */
  weekStartsOn?: CalendarWeekStart;
}

/** Builds the equal-column time scale covering `from…to`. */
export function ganttTimeline({ unit = 'week', from, to, weekStartsOn = 1 }: GanttTimelineOptions): GanttTimeline {
  const lo = from.getTime() <= to.getTime() ? from : to;
  const hi = from.getTime() <= to.getTime() ? to : from;
  if (unit === 'month') {
    const start = new Date(lo.getFullYear(), lo.getMonth(), 1);
    const monthsTo = (d: Date) => (d.getFullYear() - start.getFullYear()) * 12 + d.getMonth() - start.getMonth();
    const units = Math.max(1, monthsTo(hi) + 1);
    return {
      unit,
      start,
      units,
      periods: Array.from({ length: units }, (_, i) => new Date(start.getFullYear(), start.getMonth() + i, 1)),
      position: (d) => monthsTo(d) + (d.getDate() - 1) / daysInMonth(d),
    };
  }
  const start = startOfWeek(lo, weekStartsOn);
  const units = Math.max(1, Math.ceil((utcDay(hi) - utcDay(start) + 1) / 7));
  return {
    unit,
    start,
    units,
    periods: Array.from({ length: units }, (_, i) => addDays(start, i * 7)),
    position: (d) => (utcDay(d) - utcDay(start)) / 7,
  };
}

/** Header label of each period: "26 Oct" per week, "Nov" per month ("Jan 2027" on a January and the first column). */
export function ganttPeriodLabels(timeline: GanttTimeline, locale = 'en-US'): string[] {
  const week = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const month = new Intl.DateTimeFormat(locale, { month: 'short' });
  const monthYear = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' });
  return timeline.periods.map((p, i) =>
    timeline.unit === 'week' ? week.format(p) : (i === 0 || p.getMonth() === 0 ? monthYear : month).format(p),
  );
}
