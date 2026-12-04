/**
 * Layout of one day drawn to scale (8 am to 6 pm), for the month-and-day block
 * and, next, the day view: every event a stretch of the line as long as it
 * lasts, its label pushed down so labels never overlap, and the free stretches
 * between events (45 minutes or more) as bookable gaps.
 */
import { DAY_END, DAY_START, clockCompact, evEnd, evStart, isDone, type CalEvent, type CalNow } from './model';

export interface DayTimelineItem {
  event: CalEvent;
  /** Top and height of the event's stretch of the line, in px. */
  top: number;
  height: number;
  /** Top of the label, in px (never closer than 4px to the label above). */
  labelTop: number;
  done: boolean;
}
export interface DayTimelineFree {
  /** Start of the free stretch and its length, in minutes. */
  start: number;
  length: number;
  /** Vertical middle of the stretch, in px. */
  top: number;
}
export interface DayTimeline {
  y: (minutes: number) => number;
  hours: { top: number; label: string }[];
  items: DayTimelineItem[];
  frees: DayTimelineFree[];
  /** Top of the Now line, or null when the day is not today or Now is outside 8 am to 6 pm. */
  nowTop: number | null;
  height: number;
  /** Bottom of the last label. */
  labelsBottom: number;
}
export interface DayTimelineOptions {
  /** The day being drawn, `YYYY-MM-DD`. */
  date: string;
  now: CalNow;
  /** Pixels per minute (0.8 on a desktop card, 0.72 on a phone). */
  px?: number;
  /** Height of one event label (the card), in px. Default 58. */
  labelHeight?: number;
  /** Leave the free stretches out (while a draft is open). */
  noFree?: boolean;
}

export function dayTimeline(list: readonly CalEvent[], o: DayTimelineOptions): DayTimeline {
  const px = o.px ?? 0.8;
  const LH = o.labelHeight ?? 58;
  const y = (m: number) => (Math.min(Math.max(m, DAY_START), DAY_END) - DAY_START) * px;
  const hours: DayTimeline['hours'] = [];
  for (let m = DAY_START; m <= DAY_END; m += 60) hours.push({ top: y(m), label: clockCompact(m) });

  const items: DayTimelineItem[] = [];
  const frees: DayTimelineFree[] = [];
  let lastBottom = -99;
  let cursor = DAY_START;
  const today = o.date === o.now.day;
  if (o.date < o.now.day) cursor = DAY_END;
  const fromNow = () => {
    if (today && cursor < o.now.minutes) cursor = Math.max(cursor, o.now.minutes);
  };
  const free = (from: number, to: number) => {
    if (o.noFree || to - from < 45) return;
    const mid = (y(from) + y(to)) / 2;
    if (mid - 14 > lastBottom) frees.push({ start: from, length: to - from, top: mid });
  };
  for (const event of list.filter((e) => evEnd(e) > DAY_START && evStart(e) < DAY_END)) {
    fromNow();
    free(cursor, evStart(event));
    cursor = Math.max(cursor, evEnd(event));
    const top = y(evStart(event));
    const height = Math.max(6, y(evEnd(event)) - top);
    const labelTop = Math.max(top - 2, lastBottom + 4);
    items.push({ event, top, height, labelTop, done: isDone(event, o.now) });
    lastBottom = labelTop + LH;
  }
  fromNow();
  free(cursor, DAY_END);
  const nowTop = today && o.now.minutes > DAY_START && o.now.minutes < DAY_END ? y(o.now.minutes) : null;
  return { y, hours, items, frees, nowTop, height: Math.max((DAY_END - DAY_START) * px, lastBottom + 50), labelsBottom: lastBottom };
}

/** Position of a time on the 8 am to 6 pm bars, as a percentage. */
export const barPercent = (m: number): number => ((Math.min(Math.max(m, DAY_START), DAY_END) - DAY_START) / (DAY_END - DAY_START)) * 100;
