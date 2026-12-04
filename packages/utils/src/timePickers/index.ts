/**
 * Framework-free maths and keyboard models for the time-picker blocks.
 * Times are minutes since midnight (0–1439) unless a name says otherwise.
 * Nothing here builds markup: React and Vue views render from these results.
 */

export type Clock = 12 | 24;

const THIN = ' ';

export const timeClamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
export const timeWrap = (n: number, size: number) => ((n % size) + size) % size;

export interface TimeParts {
  /** Hour as shown: 1–12 on a 12 h clock, 0–23 on 24 h. */
  hour: number;
  minute: number;
  /** 'am' | 'pm' on a 12 h clock, '' on 24 h. */
  period: 'am' | 'pm' | '';
}

export function timeParts(min: number, clock: Clock): TimeParts {
  const m = timeWrap(Math.round(min), 1440);
  const h = Math.floor(m / 60);
  const minute = m % 60;
  if (clock === 24) return { hour: h, minute, period: '' };
  return { hour: h % 12 === 0 ? 12 : h % 12, minute, period: h < 12 ? 'am' : 'pm' };
}

export function fromParts(hour: number, minute: number, period: 'am' | 'pm' | '', clock: Clock): number {
  if (clock === 24) return timeWrap(hour, 24) * 60 + timeClamp(minute, 0, 59);
  const h12 = timeWrap(hour, 12);
  return (h12 + (period === 'pm' ? 12 : 0)) * 60 + timeClamp(minute, 0, 59);
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** "9:30 am" / "09:30". `bare` leaves the am/pm marker off. */
export function formatTime(min: number, clock: Clock, opts: { bare?: boolean; zeroMinutes?: boolean } = {}): string {
  const p = timeParts(min, clock);
  if (clock === 24) return `${pad2(p.hour)}:${pad2(p.minute)}`;
  const base = `${p.hour}:${pad2(p.minute)}`;
  return opts.bare ? base : `${base}${THIN}${p.period}`;
}

/** Ruler and track labels: "11 am" on a 12 h clock, "11:00" on 24 h. */
export function formatTrackHour(min: number, clock: Clock): string {
  const p = timeParts(min, clock);
  return clock === 24 ? `${pad2(p.hour)}:00` : `${p.hour}${THIN}${p.period}`;
}

/** "45 min", "1 h", "3 h 30 min". */
export function formatDuration(min: number, units: { h?: string; min?: string } = {}): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  const hu = units.h ?? 'h';
  const mu = units.min ?? 'min';
  if (h && m) return `${h} ${hu} ${m} ${mu}`;
  if (h) return `${h} ${hu}`;
  return `${m} ${mu}`;
}

export function snap(min: number, step: number): number {
  return Math.round(min / step) * step;
}

/**
 * Typed digits → minutes. "930p" → 9:30 pm, "11" → 11:00 (hour only), "130" → 1:30,
 * "1430" → 14:30. On a 12 h clock a trailing a/p sets the period; without one the
 * `fallbackPeriod` applies. Returns null when the text isn't a time yet.
 */
export function parseTyped(text: string, clock: Clock, fallbackPeriod: 'am' | 'pm' = 'am'): number | null {
  const s = text.trim().toLowerCase().replace(/[^0-9ap:]/g, '');
  const m = /^(\d{1,4}|\d{1,2}:\d{2})([ap])?$/.exec(s);
  if (!m) return null;
  const digits = m[1]!.replace(':', '');
  let hour: number;
  let minute = 0;
  if (digits.length <= 2) {
    hour = Number(digits);
  } else {
    minute = Number(digits.slice(-2));
    hour = Number(digits.slice(0, -2));
  }
  if (minute > 59) return null;
  if (clock === 24) return hour > 23 ? null : hour * 60 + minute;
  if (hour > 12 && !m[2]) return hour > 23 ? null : hour * 60 + minute;
  if (hour > 12 || hour === 0) return null;
  const period = (m[2] === 'a' ? 'am' : m[2] === 'p' ? 'pm' : fallbackPeriod) as 'am' | 'pm';
  return fromParts(hour, minute, period, 12);
}

// ── Wheels ──────────────────────────────────────────────────────────────────

export interface WheelOption {
  value: number;
  label: string;
  /** Greyed and struck: the wheel steps over it. */
  disabled?: boolean;
  /** What typed characters match instead of the label (a day wheel matches "19", not "Fri 19 FEB"). */
  match?: string;
}

/** Index of the next enabled option from `from`, stepping `delta` (±1) and wrapping when `loop`. */
export function nextEnabled(options: readonly WheelOption[], from: number, delta: number, loop: boolean): number {
  const n = options.length;
  if (!n) return from;
  const dir = delta < 0 ? -1 : 1;
  let steps = Math.abs(delta);
  let i = from;
  let guard = n * 2;
  while (steps > 0 && guard-- > 0) {
    let j = i + dir;
    if (loop) j = timeWrap(j, n);
    else if (j < 0 || j >= n) break;
    i = j;
    if (!options[i]!.disabled) steps -= 1;
  }
  return options[i]?.disabled ? from : i;
}

/** The enabled option closest to `index`, ties going the way `prefer` points (default forward). */
export function nearestEnabled(options: readonly WheelOption[], index: number, prefer = 1): number {
  const n = options.length;
  const at = timeClamp(index, 0, n - 1);
  if (!options[at]?.disabled) return at;
  for (let d = 1; d < n; d++) {
    const a = at + d * prefer;
    const b = at - d * prefer;
    if (a >= 0 && a < n && !options[a]!.disabled) return a;
    if (b >= 0 && b < n && !options[b]!.disabled) return b;
  }
  return at;
}

export type WheelKeyAction = { index: number } | { type: string } | null;

/** APG spinbutton keys for a wheel: arrows step, Page keys jump, Home / End go to the ends. */
export function wheelKey(
  key: string,
  options: readonly WheelOption[],
  index: number,
  opts: { loop?: boolean; page?: number } = {},
): number | null {
  const page = opts.page ?? 5;
  const loop = !!opts.loop;
  switch (key) {
    case 'ArrowUp':
      return nextEnabled(options, index, -1, loop);
    case 'ArrowDown':
      return nextEnabled(options, index, 1, loop);
    case 'PageUp':
      return nextEnabled(options, index, -page, loop);
    case 'PageDown':
      return nextEnabled(options, index, page, loop);
    case 'Home':
      return nearestEnabled(options, 0, 1);
    case 'End':
      return nearestEnabled(options, options.length - 1, -1);
    default:
      return null;
  }
}

/** Typed characters on a wheel: digits accumulate for ~800 ms by the caller; the first option whose label starts with them wins. */
export function matchTyped(options: readonly WheelOption[], buffer: string): number {
  const b = buffer.toLowerCase();
  if (!b) return -1;
  const key = (o: WheelOption) => (o.match ?? o.label).toLowerCase();
  const stripped = b.replace(/^0+(?=\d)/, '');
  const exact = options.findIndex((o) => !o.disabled && key(o) === b);
  if (exact >= 0) return exact;
  return options.findIndex((o) => !o.disabled && (key(o).startsWith(b) || key(o).replace(/^0+(?=\d)/, '').startsWith(stripped)));
}

/**
 * Fling: given a release velocity (px/ms) returns how many rows the wheel
 * should glide past before it snaps, using simple friction.
 */
export function flingRows(velocityPxPerMs: number, rowHeight: number): number {
  const friction = 0.0028;
  const distance = (velocityPxPerMs * Math.abs(velocityPxPerMs)) / (2 * friction);
  return Math.round(distance / rowHeight);
}

// ── Open slots (wheels, ruler, day bar) ─────────────────────────────────────

export interface Interval {
  from: number;
  to: number;
}

export const overlaps = (a: Interval, b: Interval) => a.from < b.to && b.from < a.to;

export function isFree(from: number, length: number, booked: readonly Interval[], open: Interval = { from: 0, to: 1440 }): boolean {
  if (from < open.from || from + length > open.to) return false;
  return !booked.some((b) => overlaps({ from, to: from + length }, b));
}

/** Nearest start (on the `step` grid) where `length` fits without touching booked time; null when the day is full. */
export function nearestFree(
  target: number,
  length: number,
  booked: readonly Interval[],
  open: Interval,
  step = 15,
  prefer = 1,
): number | null {
  const start = timeClamp(snap(target, step), open.from, open.to - length);
  const max = Math.ceil((open.to - open.from) / step);
  for (let d = 0; d <= max; d++) {
    const a = start + d * step * prefer;
    const b = start - d * step * prefer;
    if (isFree(a, length, booked, open)) return a;
    if (d && isFree(b, length, booked, open)) return b;
  }
  return null;
}

/** Next free start strictly in `dir` from `from` (keys hop over booked time). */
export function hopFree(from: number, dir: 1 | -1, length: number, booked: readonly Interval[], open: Interval, step = 15): number | null {
  for (let t = from + dir * step; t >= open.from && t + length <= open.to; t += dir * step) {
    if (isFree(t, length, booked, open)) return t;
  }
  return null;
}

/** Share of the day's quarter-hour starts that are taken (0–1), for the date load bar. */
export function loadOf(booked: readonly Interval[], open: Interval, step = 15): number {
  let total = 0;
  let taken = 0;
  for (let t = open.from; t + step <= open.to; t += step) {
    total += 1;
    if (booked.some((b) => overlaps({ from: t, to: t + step }, b))) taken += 1;
  }
  return total ? taken / total : 1;
}

// ── Zones ───────────────────────────────────────────────────────────────────

export interface Zone {
  id: string;
  /** "London", "New York". */
  name: string;
  /** "GMT", "GMT−5". */
  abbr: string;
  /** Offset from the host zone in minutes (New York is −300 against London). */
  offset: number;
}

/** Shifts a time into another zone; `dayShift` is −1 / 0 / +1 days. */
export function inZone(min: number, offset: number): { min: number; dayShift: number } {
  const raw = min + offset;
  return { min: timeWrap(raw, 1440), dayShift: Math.floor(raw / 1440) };
}

// ── Dial (alarm lead time) ──────────────────────────────────────────────────

/** Pointer position around the centre → value on a `max` scale, 0 at twelve o'clock, clockwise. */
export function dialValue(dx: number, dy: number, max: number): number {
  const angle = Math.atan2(dx, -dy); // 0 at top, clockwise positive
  const turns = timeWrap(angle / (Math.PI * 2), 1);
  return Math.round(turns * max);
}

/** Keep a dragged value from wrapping across twelve o'clock: it sticks at 0 or max instead. */
export function dialStick(prev: number, next: number, max: number): number {
  if (prev > max * 0.75 && next < max * 0.25) return max;
  if (prev < max * 0.25 && next > max * 0.75) return 0;
  return timeClamp(next, 0, max);
}

/** Dial keyboard: arrows 1, Page keys 5, Home / End. */
export function dialKey(key: string, value: number, max: number): number | null {
  switch (key) {
    case 'ArrowUp':
    case 'ArrowRight':
      return timeClamp(value + 1, 0, max);
    case 'ArrowDown':
    case 'ArrowLeft':
      return timeClamp(value - 1, 0, max);
    case 'PageUp':
      return timeClamp(value + 5, 0, max);
    case 'PageDown':
      return timeClamp(value - 5, 0, max);
    case 'Home':
      return 0;
    case 'End':
      return max;
    default:
      return null;
  }
}

// ── Timer (pop-over time pickers) ───────────────────────────────────────────

export interface Hms {
  h: number;
  m: number;
  s: number;
}

export const toSeconds = ({ h, m, s }: Hms) => h * 3600 + m * 60 + s;

export function fromSeconds(total: number): Hms {
  const t = Math.max(0, Math.round(total));
  return { h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}

/** "00:25:00". */
export function formatHms({ h, m, s }: Hms): string {
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

/** Spoken total: "25 min", "1 h 5 min", "90 sec". */
export function formatSpoken(total: Hms, units: { h?: string; min?: string; s?: string } = {}): string {
  const hu = units.h ?? 'h';
  const mu = units.min ?? 'min';
  const su = units.s ?? 'sec';
  const parts: string[] = [];
  if (total.h) parts.push(`${total.h} ${hu}`);
  if (total.m) parts.push(`${total.m} ${mu}`);
  if (total.s) parts.push(`${total.s} ${su}`);
  return parts.length ? parts.join(' ') : `0 ${su}`;
}

export const HMS_MAX = { h: 23, m: 59, s: 59 } as const;

/** Adds minutes to a duration, carrying into hours (capped at 23:59:59). */
export function addMinutes(t: Hms, minutes: number): Hms {
  const next = Math.min(toSeconds(t) + minutes * 60, 23 * 3600 + 59 * 60 + 59);
  return fromSeconds(next);
}

/**
 * Hold-to-repeat schedule for the up / down buttons: first repeat after 400 ms,
 * then faster the longer it is held. Returns the delay before repeat number `n` (0-based).
 */
export function repeatDelay(n: number): number {
  if (n === 0) return 400;
  return Math.max(40, 160 - n * 12);
}

/** Wall-clock end of a countdown: "10:42 am". */
export function endsAt(nowMin: number, seconds: number): number {
  return timeWrap(nowMin + Math.round(seconds / 60), 1440);
}

// ── Ranges (office hours) ───────────────────────────────────────────────────

export interface TimeRange {
  id: string;
  /** Minutes since midnight. */
  from: number;
  /** Minutes since midnight; 1440 means midnight at the day's end. */
  to: number;
}

/** For each range that overlaps another, the range it overlaps (the first one found). */
export function overlapMap(ranges: readonly TimeRange[]): Map<string, TimeRange> {
  const out = new Map<string, TimeRange>();
  ranges.forEach((a) => {
    const other = ranges.find((b) => b.id !== a.id && overlaps(a, b));
    if (other) out.set(a.id, other);
  });
  return out;
}

export const totalMinutes = (ranges: readonly TimeRange[]) => ranges.reduce((sum, r) => sum + Math.max(0, r.to - r.from), 0);

/** A new range after the last one: an hour long, on the quarter hour, clamped to the day; null when the day is full. */
export function nextRange(ranges: readonly TimeRange[], id: string, length = 60): TimeRange | null {
  const end = ranges.reduce((m, r) => Math.max(m, r.to), 9 * 60 - 60);
  const from = Math.min(1440 - 15, snap(end + 60, 15));
  const to = Math.min(1440, from + length);
  if (to <= from) return null;
  return { id, from, to };
}

/** Every quarter hour from `from` to `to` inclusive (1440 included as "12:00 am"). */
export function quarterHours(from = 0, to = 1425): number[] {
  const out: number[] = [];
  for (let m = from; m <= to; m += 15) out.push(m);
  return out;
}

/** Keep the length of a range when its start moves, within the day. */
export function moveFrom(range: TimeRange, from: number): TimeRange {
  const length = range.to - range.from;
  const start = timeClamp(from, 0, 1440 - 15);
  return { ...range, from: start, to: Math.min(1440, start + length) };
}

/**
 * One typed field for a timer length: "1h 30m", "90s", "25" (minutes), "12:30"
 * (minutes and seconds) or "1:05:00". Returns null when it isn't a duration.
 */
export function parseHms(text: string): Hms | null {
  const s = text.trim().toLowerCase();
  if (!s) return null;
  let total: number | null = null;
  if (/^\d+$/.test(s)) total = Number(s) * 60;
  else if (/^\d+:\d{1,2}$/.test(s)) {
    const [m, sec] = s.split(':').map(Number);
    total = m! * 60 + sec!;
  } else if (/^\d+:\d{1,2}:\d{1,2}$/.test(s)) {
    const [h, m, sec] = s.split(':').map(Number);
    total = h! * 3600 + m! * 60 + sec!;
  } else if (/^(\d+\s*h)?\s*(\d+\s*m(in)?)?\s*(\d+\s*s(ec)?)?$/.test(s)) {
    const g = (re: RegExp) => Number(re.exec(s)?.[1] ?? 0);
    total = g(/(\d+)\s*h/) * 3600 + g(/(\d+)\s*m/) * 60 + g(/(\d+)\s*s/);
  }
  if (total == null || Number.isNaN(total)) return null;
  return fromSeconds(Math.min(total, 23 * 3600 + 59 * 60 + 59));
}

/** "1h 30m", "25m", "45s": the compact form the typed field shows. */
export function formatCompact({ h, m, s }: Hms): string {
  const parts: string[] = [];
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (s) parts.push(`${s}s`);
  return parts.length ? parts.join(' ') : '0m';
}
