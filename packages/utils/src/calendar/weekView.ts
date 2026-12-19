/**
 * The week calendars' view model: plain functions from events + state to everything a week
 * grid, a lens or a line draws (columns, headers, cards with their shape, free gaps, the Now
 * line, the line segments and their labels, the day agenda, the mini month). No framework:
 * React and Vue both render this and only add the clicks. Sizes are the ones the design
 * draws; text widths come from an injected `measure` so the model runs without a DOM.
 */
import {
  addIsoDays,
  allDayCount,
  allDayOn,
  bookedMinutes,
  cardRangeShort,
  clockCompact,
  dayEvents,
  durationLabel,
  evEnd,
  evLastDay,
  evStart,
  fromIso,
  hourMinute,
  isDone,
  longDay,
  matchesQuery,
  meridiem,
  midDay,
  monthName,
  rangeLabel,
  toIso,
  weekdayNames,
  type CalEvent,
  type CalNow,
} from './model';
import type { CalendarWeekStart } from './grid';

export type WeekVariant = 'grid' | 'lens' | 'line' | 'fold' | 'insp';
export type WeekView = 'day' | 'week' | 'month';
export type WeekBucket = 'p' | 't' | 'd';
export type WeekT = (key: string, values?: Record<string, string | number>) => string;
export type TextMeasure = (text: string, font: string) => number;

/** The hours the grid draws (7 am to 7 pm). */
export const WEEK_H0 = 7;
export const WEEK_H1 = 19;
export const WEEK_HN = WEEK_H1 - WEEK_H0;
const GRID_FONT_TITLE = '560 12.5px Satoshi';
const GRID_FONT_TIME = '500 11.5px Satoshi';

/** A rough text width for places without a canvas (server render, tests). */
function approxMeasure(text: string, font: string): number {
  const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 12);
  return text.length * size * 0.54;
}
/** Text width in the browser's canvas; falls back to an estimate. */
export function canvasMeasure(): TextMeasure {
  let ctx: CanvasRenderingContext2D | null = null;
  return (text, font) => {
    if (typeof document === 'undefined') return approxMeasure(text, font);
    ctx ??= document.createElement('canvas').getContext('2d');
    if (!ctx) return approxMeasure(text, font);
    ctx.font = font;
    const w = ctx.measureText(text).width;
    return w > 0 ? w : approxMeasure(text, font);
  };
}

export const bucketOf = (width: number): WeekBucket => (width < 440 ? 'p' : width < 820 ? 't' : 'd');
const gutterOf = (width: number): number => (width < 440 ? 46 : 58);
const hourHeightOf = (width: number): number => (width < 440 ? 44 : width < 820 ? 48 : 52);

/* ───────────── overlap arrangement ───────────── */

export interface PlacedEvent {
  event: CalEvent;
  /** Left edge and width as shares of the column. */
  cl: number;
  cw: number;
  z: number;
  /** An earlier card whose text keeps to its left half because a later one sits on its right. */
  under: boolean;
  /** A later card drawn on top (surface ring). */
  stacked: boolean;
  hide: boolean;
  /** Placed by lanes (a 2px gap between them) instead of cascaded. */
  lanes: boolean;
  /** Minutes this card shows before a later card covers it (its text keeps to that strip). */
  lead?: number;
}
export interface MoreChip {
  start: number;
  count: number;
}
/** Narrowest card that still reads a title beside its square, px (see cardShape). */
const NARROW_CARD = 84;
/** Height of a one-line card title, px. */
const TITLE_ROW = 24;
const byStart = (a: CalEvent, b: CalEvent) => evStart(a) - evStart(b) || evEnd(b) - evEnd(a);

/**
 * Overlap rule: a card never covers another card's text. Two events starting under 45 minutes apart
 * share the column; a later start (45 minutes or more) cascades at 50% and the earlier card's text
 * keeps to its left half. Three or more share equal lanes, at most `maxLanes` visible, the rest
 * fold into a "+n" chip.
 */
function arrangeDay(events: readonly CalEvent[], maxLanes = 3, fit?: { width: number; hh: number }): { placed: PlacedEvent[]; chips: MoreChip[] } {
  const list = [...events].sort(byStart);
  const clusters: CalEvent[][] = [];
  let cur: CalEvent[] = [];
  let end = -1;
  for (const e of list) {
    if (cur.length && evStart(e) >= end) {
      clusters.push(cur);
      cur = [];
      end = -1;
    }
    cur.push(e);
    end = Math.max(end, evEnd(e));
  }
  if (cur.length) clusters.push(cur);
  const placed: PlacedEvent[] = [];
  const chips: MoreChip[] = [];
  for (const c of clusters) {
    const ps: PlacedEvent[] = c.map((event, i) => ({ event, cl: 0, cw: 1, z: i + 1, under: false, stacked: false, hide: false, lanes: false }));
    placed.push(...ps);
    if (c.length === 1) continue;
    if (c.length === 2) {
      const [a, b] = ps as [PlacedEvent, PlacedEvent];
      const gap = evStart(b.event) - evStart(a.event);
      if (gap >= 45) {
        a.under = true;
        b.cl = 0.5;
        b.cw = 0.5;
        b.stacked = true;
        b.z = 3;
      } else if (fit && fit.width / 2 < NARROW_CARD && (gap / 60) * fit.hh >= TITLE_ROW) {
        // two half lanes would be too narrow for any title: the later card cascades over the
        // right two thirds and the earlier one shows its title on one line above it
        a.lead = gap;
        b.cl = 1 / 3;
        b.cw = 2 / 3;
        b.stacked = true;
        b.z = 3;
      } else {
        a.cw = b.cw = 0.5;
        b.cl = 0.5;
        a.lanes = b.lanes = true;
      }
      continue;
    }
    const ends: number[] = [];
    const laneOf = new Map<PlacedEvent, number>();
    for (const p of ps) {
      let l = ends.findIndex((x) => x <= evStart(p.event));
      if (l < 0) {
        l = ends.length;
        ends.push(evEnd(p.event));
      } else ends[l] = evEnd(p.event);
      laneOf.set(p, l);
    }
    const L = ends.length;
    if (L <= maxLanes) {
      for (const p of ps) {
        const l = laneOf.get(p) as number;
        p.cw = 1 / L;
        p.cl = l / L;
        p.lanes = true;
      }
      continue;
    }
    const hid = ps.filter((p) => (laneOf.get(p) as number) >= maxLanes - 1);
    for (const p of ps) {
      if ((laneOf.get(p) as number) < maxLanes - 1) {
        p.cw = 1 / maxLanes;
        p.cl = (laneOf.get(p) as number) / maxLanes;
        p.lanes = true;
      }
    }
    for (const p of hid) p.hide = true;
    chips.push({ start: Math.min(...hid.map((p) => evStart(p.event))), count: hid.length });
  }
  return { placed, chips };
}

/** Lane (0, 1, ...) of every event of a day for the line view: overlapping events go to a second line. */
function lineLanes(events: readonly CalEvent[]): Map<string, number> {
  const list = [...events].sort(byStart);
  const out = new Map<string, number>();
  let cluster: { id: string; lane: number }[] = [];
  let end = -1;
  let lanesEnd: number[] = [];
  for (const e of list) {
    if (evStart(e) >= end && cluster.length) {
      cluster = [];
      lanesEnd = [];
    }
    let l = lanesEnd.findIndex((x) => x <= evStart(e));
    if (l < 0) {
      l = lanesEnd.length;
      lanesEnd.push(evEnd(e));
    } else lanesEnd[l] = evEnd(e);
    out.set(e.id, l);
    cluster.push({ id: e.id, lane: l });
    end = Math.max(end, evEnd(e));
  }
  return out;
}

/** Free stretches of 45 minutes or more between 8 am and 6 pm (from the next quarter hour today, none in the past). */
function freeGaps(list: readonly CalEvent[], iso: string, now: CalNow): [number, number][] {
  const out: [number, number][] = [];
  if (iso < now.day) return out;
  let cur = 8 * 60;
  if (iso === now.day) cur = Math.max(cur, Math.ceil(now.minutes / 15) * 15);
  for (const e of list) {
    if (evStart(e) - cur >= 45 && evStart(e) <= 18 * 60) out.push([cur, evStart(e)]);
    cur = Math.max(cur, evEnd(e));
  }
  if (18 * 60 - cur >= 45) out.push([cur, 18 * 60]);
  return out;
}

/* ───────────── card shapes ───────────── */

export interface CardShape {
  kind: 'mark' | 'nar' | 'wrap' | 'one' | 'full';
  /** Draw the category square. */
  sq: boolean;
  /** Title lines before the ellipsis (nar / wrap). */
  clamp?: number;
  /** The second row ("10 › 11:30 am"). */
  r2?: string;
  /** The start time on a one-line card. */
  tm?: string;
  avatars?: boolean;
  tight?: boolean;
}
export type CardTier = 'card' | 'title' | 'mark';

/** How an event card fills its box: what it shows depends on its height, its width and how many words fit. */
function cardShape(ev: CalEvent, tier: CardTier, ht: number, wpx: number, measure: TextMeasure): CardShape {
  const s = evStart(ev);
  const e = evEnd(ev);
  const short = e - s <= 30;
  const hmS = (m: number) => (m % 60 ? hourMinute(m) : String((Math.floor(m / 60) % 12) || 12));
  const crowd = (ev.people?.length ?? 0) > 1;
  if (tier === 'mark') return { kind: 'mark', sq: false };
  if (wpx < 84) {
    const pad = ht < 26 ? 4 : 8;
    return { kind: 'nar', sq: false, clamp: Math.max(1, Math.min(3, Math.floor((ht - pad) / 15.6))), tight: ht < 26 };
  }
  const lcW = (extra: number) => Math.max(1, Math.min(3, Math.floor((ht - 13 - extra) / 15.6)));
  const room = wpx - 34;
  const tw = measure(ev.title, GRID_FONT_TITLE);
  if (tier === 'card' && !short && ht >= 44) {
    let r2 = cardRangeShort(s, e);
    if (measure(r2, GRID_FONT_TIME) > wpx - 40) r2 = `${hmS(s)} ${meridiem(s)}`;
    if (tw > room) return ht >= 13 + 15.6 * 2 + 17 ? { kind: 'wrap', sq: true, clamp: lcW(17), r2 } : { kind: 'wrap', sq: true, clamp: lcW(0) };
    return { kind: 'full', sq: true, r2, avatars: ht >= 100 && crowd && wpx > 110 };
  }
  if (tier === 'title') {
    return ht < 34 || short ? { kind: 'one', sq: true } : { kind: 'wrap', sq: true, clamp: lcW(0) };
  }
  const longW = Math.max(...ev.title.split(' ').map((w) => measure(w, '560 12px Satoshi')));
  if (!short && ht >= 34 && tw > room) return { kind: 'wrap', sq: !(longW > wpx - 36), clamp: lcW(0) };
  if (short || ht < 44) {
    return tw + measure(hmS(s), GRID_FONT_TIME) + 8 > room ? { kind: 'one', sq: true } : { kind: 'one', sq: true, tm: hmS(s) };
  }
  return { kind: 'full', sq: true, r2: cardRangeShort(s, e), avatars: ht >= 100 && crowd && wpx > 110 };
}

/* ───────────── the chrome ───────────── */

export interface WeekInput {
  events: readonly CalEvent[];
  now: CalNow;
  variant: WeekVariant;
  view: WeekView;
  /** The picked day. */
  sel: string;
  /** The day that holds the keyboard focus in the grid, and its hour. */
  focusDay?: string;
  focusHour?: number;
  /** Width of the block's white card, px. */
  width: number;
  query: string;
  draft: { iso: string; start: number; end: number } | null;
  weekStartsOn: CalendarWeekStart;
  locale: string;
  /** Days of the week that are off (0 = Sunday), hatched. */
  daysOff: readonly number[];
  measure: TextMeasure;
  t: WeekT;
  openId?: string | null;
}

const hourLabel = (h: number): string => clockCompact(h * 60);

export function weekDaysOf(sel: string, view: WeekView, weekStartsOn: CalendarWeekStart): string[] {
  if (view === 'day') return [sel];
  const d = fromIso(sel);
  const back = (d.getDay() - weekStartsOn + 7) % 7;
  const first = addIsoDays(sel, -back);
  return Array.from({ length: 7 }, (_, i) => addIsoDays(first, i));
}

/** "26 – 2 May" style label of the week, the day's long name, or the month. */
export function weekTitle(input: Pick<WeekInput, 'view' | 'sel' | 'weekStartsOn' | 'locale'>): string {
  const { view, sel, locale } = input;
  const d = fromIso(sel);
  if (view === 'day') return longDay(d, locale);
  if (view === 'month') return `${monthName(d, locale)} ${d.getFullYear()}`;
  const days = weekDaysOf(sel, 'week', input.weekStartsOn);
  const a = fromIso(days[0] as string);
  const b = fromIso(days[6] as string);
  const short = (x: Date) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(x).replace('.', '');
  return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${monthName(b, locale)}` : `${a.getDate()} ${short(a)} – ${b.getDate()} ${short(b)}`;
}

const isOffDay = (iso: string, off: readonly number[]) => off.includes(fromIso(iso).getDay());

/* ───────────── the time grid (week and lens) ───────────── */

export interface GridHeader {
  iso: string;
  col: number;
  over: string;
  num: number;
  today: boolean;
  off: boolean;
  sel: boolean;
  label: string;
  /** Day bar (lens): width px and the segments. */
  bar: { width: number; title: string; segs: { id: string; category: string; flex: number; start: number; end: number; past: boolean }[] } | null;
}
export interface GridSpan {
  event: CalEvent;
  colStart: number;
  colEnd: number;
  mt: number;
  cl: boolean;
  cr: boolean;
  past: boolean;
  dim: boolean;
  tm: string | null;
  label: string;
}
export interface GridCard {
  event: CalEvent;
  placed: PlacedEvent;
  top: number;
  height: number;
  shape: CardShape;
  past: boolean;
  dim: boolean;
  open: boolean;
  /** Width the card is laid out in, px. */
  width: number;
  label: string;
}
export interface GridLane {
  iso: string;
  col: number;
  tier: CardTier;
  cards: GridCard[];
  chips: { top: number; count: number; left: number; w: number; label: string }[];
  frees: { start: number; len: number; top: number; label: string; text: string }[];
  nowTop: number | null;
  draft: { top: number; height: number; small: boolean; tall: boolean; start: number; end: number } | null;
}
export interface GridModel {
  bucket: WeekBucket;
  gut: number;
  hh: number;
  columns: string;
  adh: number;
  headers: GridHeader[];
  spans: GridSpan[];
  hours: { hour: number; label: string; near: boolean }[];
  cells: { iso: string; hour: number; col: number; off: boolean; label: string; tab: boolean }[];
  lanes: GridLane[];
  now: { y: number; label: string } | null;
  weights: number[];
  ariaLabel: string;
}

const isPast = (e: CalEvent, now: CalNow) => isDone(e, now);

/** A day bar: booked hours between 8 am and 6 pm as segments by category (the lens's headers and the folded day's tray). */
export function dayBar(events: readonly CalEvent[], iso: string, now: CalNow, bucket: WeekBucket, t: WeekT): NonNullable<GridHeader['bar']> {
  const list = dayEvents(events, iso).filter((e) => evEnd(e) > 8 * 60 && evStart(e) < 18 * 60);
  const tot = bookedMinutes(list);
  return {
    width: Math.max(tot ? 4 : 0, Math.min(bucket === 'p' ? 24 : 60, (tot / 60) * (bucket === 'p' ? 3 : 7))),
    title: t('calendar.week.bookedFor', { duration: durationLabel(tot) }),
    segs: list.map((e) => ({ id: e.id, category: e.category, flex: Math.min(evEnd(e), 18 * 60) - Math.max(evStart(e), 8 * 60), start: evStart(e), end: evEnd(e), past: isPast(e, now) })),
  };
}

function lensWeights(days: readonly string[], sel: string, width: number): number[] {
  if (days.length === 1) return [1];
  return days.map((d) => (d === sel ? (width < 440 ? 4 : width < 820 ? 3.4 : 3.2) : 1));
}

export function gridModel(i: WeekInput): GridModel {
  const { now, variant, view, sel, locale, t } = i;
  const days = weekDaysOf(sel, view, i.weekStartsOn);
  const bucket = bucketOf(i.width);
  const gut = gutterOf(i.width);
  const hh = hourHeightOf(i.width);
  const lens = variant === 'lens' && days.length > 1;
  const weights = lens ? lensWeights(days, sel, i.width) : days.map(() => 1);
  const sum = weights.reduce((a, b) => a + b, 0);
  const names = weekdayNames(locale, 0);
  const match = (e: CalEvent) => matchesQuery(e, i.query);
  const tier = (iso: string): CardTier => {
    if (view === 'day') return 'card';
    if (lens) return iso === sel ? 'card' : bucket === 'd' ? 'title' : 'mark';
    return bucket === 'p' ? 'mark' : bucket === 't' ? 'title' : 'card';
  };
  const headers: GridHeader[] = days.map((iso, k) => {
    const d = fromIso(iso);
    const alls = allDayOn(i.events, iso);
    const off = isOffDay(iso, i.daysOff);
    const name = names[d.getDay()] as { long: string; short: string; narrow: string };
    return {
      iso,
      col: k + 2,
      over: bucket === 'p' ? name.narrow : name.short,
      num: d.getDate(),
      today: iso === now.day,
      off,
      sel: iso === sel,
      label: `${longDay(d, locale)}${iso === now.day ? `, ${t('calendar.week.todaySuffix')}` : ''}${off ? `, ${t('calendar.week.dayOff')}` : ''}${alls.map((a) => `, ${a.title}, ${t('calendar.week.allDay').toLowerCase()}`).join('')}`,
      bar: lens ? dayBar(i.events, iso, now, bucket, t) : null,
    };
  });

  /* all-day bars across the columns */
  const first = days[0] as string;
  const last = days[days.length - 1] as string;
  const vis = i.events
    .filter((a) => a.allDay && !(evLastDay(a) < first || a.date > last))
    .sort((p, q) => (p.date < q.date ? -1 : p.date > q.date ? 1 : evLastDay(q) < evLastDay(p) ? -1 : 1));
  const laneEnd: number[] = [];
  const laneOfSpan = new Map<string, number>();
  for (const a of vis) {
    const s0 = Math.max(days.indexOf(a.date < first ? first : a.date), 0);
    let l = laneEnd.findIndex((x) => x < s0);
    if (l < 0) {
      l = laneEnd.length;
      laneEnd.push(0);
    }
    const e0 = days.indexOf(evLastDay(a) > last ? last : evLastDay(a));
    laneEnd[l] = e0 < 0 ? days.length - 1 : e0;
    laneOfSpan.set(a.id, l);
  }
  const nL = Math.max(1, laneEnd.length);
  const ph = bucket === 'p';
  const step = ph ? 10 : 28;
  const adh = ph ? Math.max(28, nL * step + 14) : nL * step + 8;
  const mt0 = ph ? (adh - (nL * step - 4)) / 2 : 6;
  const spans: GridSpan[] = vis.map((a) => {
    const s = a.date < first ? first : a.date;
    const e = evLastDay(a) > last ? last : evLastDay(a);
    const n = allDayCount(a);
    const showTm = days.indexOf(e) - days.indexOf(s) > 0 || (bucket === 'd' && view === 'day');
    return {
      event: a,
      colStart: days.indexOf(s) + 2,
      colEnd: days.indexOf(e) + 3,
      mt: mt0 + (laneOfSpan.get(a.id) ?? 0) * step,
      cl: a.date < first,
      cr: evLastDay(a) > last,
      past: isPast(a, now),
      dim: !match(a),
      tm: showTm ? (n > 1 ? t('calendar.month.days', { count: n }) : t('calendar.week.allDay')) : null,
      label: `${a.title}, ${t('calendar.week.allDay').toLowerCase()}, ${n > 1 ? t('calendar.month.days', { count: n }) : t('calendar.week.oneDay')}`,
    };
  });

  /* lanes with their cards */
  const margin = bucket === 'p' ? 2 : 4;
  const laneWidth = (k: number) => Math.max(40, ((i.width - gut) * (weights[k] as number)) / sum - 2 * margin);
  const lanes: GridLane[] = days.map((iso, k) => {
    const tr = tier(iso);
    const W = laneWidth(k);
    const list = dayEvents(i.events, iso).filter((e) => evEnd(e) > WEEK_H0 * 60 && evStart(e) < WEEK_H1 * 60);
    const { placed, chips } = arrangeDay(list, tr === 'mark' ? 99 : W >= 150 ? 3 : 2, tr === 'mark' ? undefined : { width: W, hh });
    const y = (m: number) => ((m - WEEK_H0 * 60) / 60) * hh;
    const cards: GridCard[] = placed
      .filter((p) => !p.hide)
      .map((p) => {
        const ev = p.event;
        const height = Math.max(((evEnd(ev) - evStart(ev)) / 60) * hh - 2, 20);
        let shape = cardShape(ev, tr, p.lead ? Math.min(height, (p.lead / 60) * hh - 2) : height, W * (p.under ? 0.5 : p.cw), i.measure);
        // a card with a later one over its lower part keeps its title on the top line (a stack), never centred under it
        if (p.lead && shape.kind === 'one') shape = { kind: 'wrap', sq: true, clamp: 1 };
        return { event: ev, placed: p, top: y(evStart(ev)), height, shape, past: isPast(ev, now), dim: !match(ev), open: i.openId === ev.id, width: W, label: t('calendar.month.eventAria', { title: ev.title, range: rangeLabel(evStart(ev), evEnd(ev)) }) };
      });
    const hasDraft = i.draft?.iso === iso;
    const maxL = tr === 'mark' ? 99 : W >= 150 ? 3 : 2;
    const frees =
      tr === 'card' && (lens || view === 'day') && !hasDraft
        ? freeGaps(dayEvents(i.events, iso), iso, now).map(([a, b]) => ({
            start: a,
            len: b - a,
            top: y((a + b) / 2),
            label: t('calendar.week.bookFree', { duration: durationLabel(b - a), time: clockCompact(a) }),
            text: t('calendar.month.freeFor', { duration: durationLabel(b - a) }),
          }))
        : [];
    let draft: GridLane['draft'] = null;
    if (hasDraft && i.draft) {
      const height = Math.max(((i.draft.end - i.draft.start) / 60) * hh - 2, 30);
      const small = W < 190 || height < 40;
      draft = { top: y(i.draft.start), height, small, tall: small && height >= 56, start: i.draft.start, end: i.draft.end };
    }
    return {
      iso,
      col: k + 2,
      tier: tr,
      cards,
      chips: chips.map((c) => ({ top: y(c.start), count: c.count, left: (maxL - 1) / maxL, w: 1 / maxL, label: t('calendar.week.moreEvents', { count: c.count }) })),
      frees,
      nowTop: iso === now.day ? y(now.minutes) : null,
      draft,
    };
  });

  const fd = i.focusDay && days.includes(i.focusDay) ? i.focusDay : days.includes(sel) ? sel : (days[0] as string);
  const fh = i.focusHour ?? 13;
  const cells: GridModel['cells'] = [];
  for (let r = 0; r < WEEK_HN; r++) {
    const hr = WEEK_H0 + r;
    days.forEach((iso, k) => {
      const evs = dayEvents(i.events, iso).filter((e) => evStart(e) < (hr + 1) * 60 && evEnd(e) > hr * 60);
      cells.push({
        iso,
        hour: hr,
        col: k + 2,
        off: isOffDay(iso, i.daysOff),
        label: `${midDay(fromIso(iso), locale)}, ${hourLabel(hr)}${evs.length ? `, ${evs.map((e) => `${e.title}, ${rangeLabel(evStart(e), evEnd(e))}`).join('; ')}` : `, ${t('calendar.week.free')}`}`,
        tab: iso === fd && hr === fh,
      });
    });
  }
  const todayIn = days.includes(now.day);
  return {
    bucket,
    gut,
    hh,
    columns: `${gut}px ${weights.map((w) => `minmax(0, ${w}fr)`).join(' ')}`,
    adh,
    headers,
    spans,
    hours: Array.from({ length: WEEK_HN }, (_, r) => {
      const hour = WEEK_H0 + r;
      const m = hour * 60;
      return { hour, label: hourLabel(hour), near: todayIn && now.minutes - m < 40 && now.minutes - m > -12 };
    }),
    cells,
    lanes,
    now: todayIn ? { y: ((now.minutes - WEEK_H0 * 60) / 60) * hh, label: bucket === 'p' ? `${hourMinute(now.minutes)}` : clockCompact(now.minutes) } : null,
    weights,
    ariaLabel: view === 'day' ? longDay(fromIso(days[0] as string), locale) : t('calendar.month.weekOf', { label: longDay(fromIso(days[0] as string), locale) }),
  };
}

/* ───────────── the line (W2) ───────────── */

export interface LineSeg {
  event: CalEvent;
  left: number;
  width: number;
  second: boolean;
  past: boolean;
  dim: boolean;
  open: boolean;
  label: string;
}
export interface LineLabel {
  event: CalEvent;
  left: number;
  maxWidth: number;
  slot: 'up' | 'dn';
  time: string;
  past: boolean;
  dim: boolean;
}
export interface LineRow {
  iso: string;
  over: string;
  num: number;
  title: string;
  meta: { tone: string | null; text: string };
  today: boolean;
  off: boolean;
  sel: boolean;
  label: string;
  segs: LineSeg[];
  labels: LineLabel[];
  /** Now dot and the passed stretch, % of the track. */
  nowAt: number | null;
  draft: { left: number; width: number } | null;
  cells: { hour: number; odd: boolean; label: string; tab: boolean }[];
}
export interface LineModel {
  bucket: WeekBucket;
  lg: number;
  rh: number;
  ticks: { hour: number; label: string; show: boolean; near: boolean }[];
  rows: LineRow[];
  now: { at: number; label: string } | null;
  ariaLabel: string;
  trackWidth: number;
}

export function lineModel(i: WeekInput): LineModel {
  const { now, view, sel, locale, t } = i;
  const days = weekDaysOf(sel, view, i.weekStartsOn);
  const bucket = bucketOf(i.width);
  const lg = bucket === 'p' ? 42 : bucket === 't' ? 132 : 176;
  const rh = view === 'day' ? 96 : bucket === 'p' ? 50 : 70;
  const span = WEEK_HN * 60;
  const trackWidth = Math.max(60, i.width - (bucket === 'p' ? 10 : 24) - lg);
  const names = weekdayNames(locale, 0);
  const match = (e: CalEvent) => matchesQuery(e, i.query);
  const nowP = (now.minutes - WEEK_H0 * 60) / span;
  const onWeek = days.includes(now.day);
  const fd = i.focusDay && days.includes(i.focusDay) ? i.focusDay : days.includes(sel) ? sel : (days[0] as string);
  const fh = i.focusHour ?? 13;
  const rows: LineRow[] = days.map((iso) => {
    const d = fromIso(iso);
    const name = names[d.getDay()] as { long: string; short: string; narrow: string };
    const list = dayEvents(i.events, iso).filter((e) => evEnd(e) > WEEK_H0 * 60 && evStart(e) < WEEK_H1 * 60);
    const lanes = lineLanes(list);
    const segs: LineSeg[] = list.map((ev) => ({
      event: ev,
      left: ((evStart(ev) - WEEK_H0 * 60) / span) * 100,
      width: ((evEnd(ev) - evStart(ev)) / span) * 100,
      second: (lanes.get(ev.id) ?? 0) > 0,
      past: isPast(ev, now),
      dim: !match(ev),
      open: i.openId === ev.id,
      label: t('calendar.month.eventAria', { title: ev.title, range: rangeLabel(evStart(ev), evEnd(ev)) }),
    }));
    /* labels take the slot above the line, else the one below; an earlier label ends in an ellipsis when the next one needs its slot */
    const labels: LineLabel[] = [];
    if (bucket !== 'p' || view === 'day') {
      const slots: Record<'up' | 'dn', { ev: CalEvent; left: number; w: number; tm: string }[]> = { up: [], dn: [] };
      const endOf = (k: 'up' | 'dn') => {
        const q = slots[k][slots[k].length - 1];
        return q ? q.left + q.w : -1e9;
      };
      for (const ev of list) {
        const x0 = ((evStart(ev) - WEEK_H0 * 60) / span) * trackWidth;
        const tm = evStart(ev) % 60 ? hourMinute(evStart(ev)) : String((Math.floor(evStart(ev) / 60) % 12) || 12);
        const full = Math.ceil(i.measure(ev.title, GRID_FONT_TITLE) + 5 + i.measure(tm, GRID_FONT_TIME)) + 1;
        const k: 'up' | 'dn' = endOf('up') <= x0 - 10 ? 'up' : endOf('dn') <= x0 - 10 ? 'dn' : endOf('up') <= endOf('dn') ? 'up' : 'dn';
        const prev = slots[k][slots[k].length - 1];
        if (prev && prev.left + prev.w > x0 - 10) {
          if (x0 - 10 - prev.left < 30) continue;
          prev.w = x0 - 10 - prev.left;
        }
        let left = x0;
        let w = Math.min(full, trackWidth - x0);
        if (w < Math.min(full, 64)) {
          left = Math.max(prev ? prev.left + prev.w + 10 : 0, trackWidth - Math.min(full, 64));
          w = trackWidth - left;
        }
        slots[k].push({ ev, left, w, tm });
      }
      for (const k of ['up', 'dn'] as const) {
        for (const s of slots[k]) labels.push({ event: s.ev, left: s.left, maxWidth: s.w, slot: k, time: s.tm, past: isPast(s.ev, now), dim: !match(s.ev) });
      }
    }
    const alls = allDayOn(i.events, iso);
    const n = list.length;
    const off = isOffDay(iso, i.daysOff);
    const cat = alls[0];
    return {
      iso,
      over: name.short,
      num: d.getDate(),
      title: iso === now.day ? t('calendar.month.today') : name.long,
      meta: cat ? { tone: cat.category, text: cat.title } : { tone: null, text: n ? `${n === 1 ? t('calendar.month.eventOne') : t('calendar.month.eventCount', { count: n })} · ${durationLabel(bookedMinutes(list))}` : off ? t('calendar.week.dayOff') : t('calendar.month.nothingBooked') },
      today: iso === now.day,
      off,
      sel: iso === sel,
      label: `${longDay(d, locale)}${iso === now.day ? `, ${t('calendar.week.todaySuffix')}` : ''}`,
      segs,
      labels,
      nowAt: iso === now.day ? nowP * 100 : null,
      draft: i.draft?.iso === iso ? { left: ((i.draft.start - WEEK_H0 * 60) / span) * 100, width: ((i.draft.end - i.draft.start) / span) * 100 } : null,
      cells: Array.from({ length: WEEK_HN }, (_, r) => {
        const hr = WEEK_H0 + r;
        const evs = list.filter((e) => evStart(e) < (hr + 1) * 60 && evEnd(e) > hr * 60);
        return { hour: hr, odd: hr % 2 === 1, label: `${midDay(d, locale)}, ${hourLabel(hr)}${evs.length ? `, ${evs.map((e) => `${e.title}, ${rangeLabel(evStart(e), evEnd(e))}`).join('; ')}` : `, ${t('calendar.week.free')}`}`, tab: iso === fd && hr === fh };
      }),
    };
  });
  return {
    bucket,
    lg,
    rh,
    ticks: Array.from({ length: WEEK_HN }, (_, r) => {
      const hour = WEEK_H0 + r;
      const show = bucket === 'p' ? hour % 3 === 0 : hour % 2 === 0;
      return { hour, label: hourLabel(hour), show, near: onWeek && show && Math.abs(hour * 60 - now.minutes) < (bucket === 'p' ? 105 : 50) };
    }),
    rows,
    now: onWeek ? { at: nowP * 100, label: clockCompact(now.minutes) } : null,
    ariaLabel: view === 'day' ? longDay(fromIso(days[0] as string), locale) : t('calendar.week.lineLabel'),
    trackWidth,
  };
}

/* ───────────── the picked day under the line / the agenda ───────────── */

export type AgendaRow =
  | { kind: 'event'; event: CalEvent; past: boolean; dim: boolean }
  | { kind: 'free'; start: number; len: number; text: string; label: string }
  | { kind: 'now'; label: string; text: string };
export interface AgendaModel {
  iso: string;
  title: string;
  summary: string;
  alls: CalEvent[];
  rows: AgendaRow[];
  empty: string | null;
  addLabel: string;
}
export function agendaModel(i: Pick<WeekInput, 'events' | 'now' | 'sel' | 'query' | 'draft' | 'locale' | 't' | 'daysOff'>): AgendaModel {
  const { now, sel, t, locale } = i;
  const d = fromIso(sel);
  const list = dayEvents(i.events, sel);
  const alls = allDayOn(i.events, sel);
  const n = list.length + alls.length;
  const rows: AgendaRow[] = [];
  let cur = 8 * 60;
  let nowDone = sel !== now.day;
  const floor = sel < now.day ? 24 * 60 : sel === now.day ? Math.ceil(now.minutes / 15) * 15 : 0;
  const free = (a0: number, b: number) => {
    const a = Math.max(a0, floor);
    if (b - a >= 45 && !(i.draft && i.draft.iso === sel)) rows.push({ kind: 'free', start: a, len: b - a, text: t('calendar.month.freeFor', { duration: durationLabel(b - a) }), label: t('calendar.week.bookFree', { duration: durationLabel(b - a), time: clockCompact(a) }) });
  };
  const nowRow = (): AgendaRow => ({ kind: 'now', label: t('calendar.month.nowLine', { time: clockCompact(now.minutes) }), text: clockCompact(now.minutes) });
  for (const ev of list) {
    if (!nowDone && evStart(ev) >= now.minutes) {
      rows.push(nowRow());
      nowDone = true;
    }
    if (evStart(ev) > cur) free(cur, Math.min(evStart(ev), 18 * 60));
    rows.push({ kind: 'event', event: ev, past: isPast(ev, now), dim: !matchesQuery(ev, i.query) });
    cur = Math.max(cur, evEnd(ev));
  }
  if (!nowDone) rows.push(nowRow());
  if (cur < 18 * 60) free(cur, 18 * 60);
  return {
    iso: sel,
    title: sel === now.day ? t('calendar.month.today') : longDay(d, locale),
    summary: n ? `${n === 1 ? t('calendar.month.eventOne') : t('calendar.month.eventCount', { count: n })}${list.length ? ` · ${t('calendar.month.bookedFor', { duration: durationLabel(bookedMinutes(list)) })}` : ''}` : t('calendar.month.nothingOn'),
    alls,
    rows,
    empty: n ? null : isOffDay(sel, i.daysOff) ? t('calendar.week.dayOffSentence') : t('calendar.month.clearDay'),
    addLabel: t('calendar.month.addOn', { day: midDay(d, locale) }),
  };
}

/* ───────────── the mini month ───────────── */

export interface MiniMonthDay {
  iso: string;
  num: number;
  out: boolean;
  today: boolean;
  sel: boolean;
  tones: string[];
  label: string;
}
export function miniMonth(i: Pick<WeekInput, 'events' | 'now' | 'sel' | 'weekStartsOn' | 'locale' | 't'>): { weeks: MiniMonthDay[][]; heads: { long: string; short: string }[]; label: string } {
  const { sel, now, locale, t } = i;
  const s = fromIso(sel);
  const first = new Date(s.getFullYear(), s.getMonth(), 1);
  const lead = (first.getDay() - i.weekStartsOn + 7) % 7;
  const names = weekdayNames(locale, i.weekStartsOn);
  const weeks: MiniMonthDay[][] = [];
  for (let w = 0; w < 6; w++) {
    const row: MiniMonthDay[] = [];
    for (let k = 0; k < 7; k++) {
      const d = new Date(s.getFullYear(), s.getMonth(), 1 - lead + w * 7 + k);
      const iso = toIso(d);
      const list = dayEvents(i.events, iso);
      const cats = [...new Set(list.map((e) => e.category))].slice(0, 3);
      row.push({
        iso,
        num: d.getDate(),
        out: d.getMonth() !== s.getMonth(),
        today: iso === now.day,
        sel: iso === sel,
        tones: cats,
        label: `${longDay(d, locale)}${iso === now.day ? `, ${t('calendar.week.todaySuffix')}` : ''}, ${list.length ? t('calendar.week.eventsCount', { count: list.length }) : t('calendar.week.free')}`,
      });
    }
    weeks.push(row);
  }
  return { weeks, heads: names.map((n) => ({ long: n.long, short: n.short })), label: `${monthName(s, locale)} ${s.getFullYear()}` };
}

/* ───────────── keys ───────────── */

export type GridKeyAction =
  | { type: 'go'; day: string; hour: number }
  | { type: 'move'; dDays: number; dMinutes: number }
  | { type: 'page'; dir: 1 | -1 }
  | { type: 'open' }
  | { type: 'draft' }
  | { type: 'delete' }
  | null;

/** What a key does on a grid slot. `horizontal` is the line view, where hours run left to right. */
export function gridKeyAction(key: string, mods: { alt: boolean; ctrl: boolean }, day: string, hour: number, days: readonly string[], horizontal: boolean): GridKeyAction {
  const clampH = (h: number) => Math.max(WEEK_H0, Math.min(WEEK_H1 - 1, h));
  const map: Record<string, [number, number]> = horizontal
    ? { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
    : { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const m = map[key];
  if (m) {
    if (mods.alt) return { type: 'move', dDays: m[0], dMinutes: m[1] * 15 };
    return { type: 'go', day: addIsoDays(day, m[0]), hour: clampH(hour + m[1]) };
  }
  if (key === 'Home' || key === 'End') {
    const f = key === 'Home';
    if (mods.ctrl) return { type: 'go', day: (f ? days[0] : days[days.length - 1]) as string, hour: f ? WEEK_H0 : WEEK_H1 - 1 };
    return horizontal ? { type: 'go', day, hour: f ? WEEK_H0 : WEEK_H1 - 1 } : { type: 'go', day: (f ? days[0] : days[days.length - 1]) as string, hour };
  }
  if (key === 'PageUp' || key === 'PageDown') return { type: 'page', dir: key === 'PageDown' ? 1 : -1 };
  if (key === 'Enter' || key === ' ') return { type: 'open' };
  if (key === 'n' || key === 'N') return { type: 'draft' };
  if (key === 'Delete' || key === 'Backspace') return { type: 'delete' };
  return null;
}

/** The event under a slot: one that starts in the hour, else the latest one that started before it. */
export function eventAtSlot(events: readonly CalEvent[], iso: string, hour: number): CalEvent | undefined {
  const l = dayEvents(events, iso);
  return l.filter((e) => evStart(e) >= hour * 60 && evStart(e) < hour * 60 + 60)[0] ?? l.filter((e) => evStart(e) < hour * 60 && evEnd(e) > hour * 60).sort((a, b) => evStart(b) - evStart(a))[0];
}

/** The slot a pointer position means: minutes from the top of a lane (or the left of a track), snapped to 15 minutes. */
export const snap15 = (minutes: number): number => Math.round(minutes / 15) * 15;
export const clampSlot = (minutes: number): number => Math.max(WEEK_H0 * 60, Math.min(WEEK_H1 * 60, minutes));
export const nextFreeAfterNow = (iso: string, list: readonly CalEvent[], now: CalNow): number => {
  let s = iso === now.day ? Math.max(9 * 60, Math.ceil(now.minutes / 30) * 30) : 9 * 60;
  for (const e of list) {
    if (evEnd(e) <= s) continue;
    if (evStart(e) - s >= 30) return s;
    s = Math.max(s, evEnd(e));
  }
  return s <= 17 * 60 ? s : 9 * 60;
};

/** The events with one timed event put on a day at a start (its length stays). */
export function placeEvent(events: readonly CalEvent[], id: string, iso: string, start: number): CalEvent[] {
  return events.map((e) => {
    if (e.id !== id || e.allDay) return e;
    const len = evEnd(e) - evStart(e);
    return { ...e, date: iso, start, end: start + len };
  });
}
