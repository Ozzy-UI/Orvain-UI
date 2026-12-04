/**
 * Pure helpers of the table blocks (contact directory and its siblings):
 * filtering, sorting, tabs, the selection model with Shift ranges, the
 * tri-state of a select-all box, and the grid's arrow-key maths. No DOM, no
 * framework: React and Vue both drive their views from these.
 */

/* ── find: tabs, search, sort ───────────────────────────────────────────── */

export type TableSortDir = 'asc' | 'desc';

export interface TableSort {
  key: string;
  dir: TableSortDir;
}

export interface TableFind<T> {
  /** Free-text query; matched case-insensitively against `text(row)`. */
  query?: string;
  /** The open tab; `null` or `'all'` shows every row. */
  tab?: string | null;
  /** The sort, if any. */
  sort?: TableSort | null;
  /** The text a row is searched by. */
  text: (row: T) => string;
  /** The tab a row belongs to. */
  tabOf?: (row: T) => string;
  /** Sort value per sortable key (a number sorts numerically, anything else by locale). */
  sorts?: Record<string, (row: T) => string | number>;
}

/** The rows a table shows: tab, then query, then sort. Never mutates `rows`. */
export function tableVisible<T>(rows: readonly T[], find: TableFind<T>): T[] {
  const q = (find.query ?? '').trim().toLowerCase();
  const tab = find.tab && find.tab !== 'all' ? find.tab : null;
  let out = rows.filter((r) => (!tab || find.tabOf?.(r) === tab) && (!q || find.text(r).toLowerCase().includes(q)));
  const kf = find.sort ? find.sorts?.[find.sort.key] : undefined;
  if (find.sort && kf) {
    const sign = find.sort.dir === 'asc' ? 1 : -1;
    out = out.slice().sort((a, b) => {
      const x = kf(a);
      const y = kf(b);
      const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sign * d;
    });
  }
  return out;
}

/** The next sort when a header is pressed: new key starts ascending, the same key flips. */
export function tableNextSort(cur: TableSort | null | undefined, key: string): TableSort {
  return cur && cur.key === key ? { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' };
}

/** The `aria-sort` value of a header. */
export function tableAriaSort(cur: TableSort | null | undefined, key: string): 'ascending' | 'descending' | undefined {
  return cur && cur.key === key ? (cur.dir === 'asc' ? 'ascending' : 'descending') : undefined;
}

/** How many rows each tab holds, for the counts on the tabs. */
export function tableTabCounts<T>(rows: readonly T[], tabs: readonly string[], tabOf: (row: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of tabs) out[t] = t === 'all' ? rows.length : rows.filter((r) => tabOf(r) === t).length;
  return out;
}

/* ── select: rows, ranges, select-all ───────────────────────────────────── */

export interface TableSelection {
  keys: ReadonlySet<string>;
  /** The row a Shift-click range grows from. */
  anchor: string | null;
}

/**
 * A click on a row's box. With Shift and an anchor still on screen, the whole
 * range between them takes the new state of the clicked row.
 */
export function tableToggle(sel: TableSelection, shownKeys: readonly string[], key: string, shift = false): TableSelection {
  const next = new Set(sel.keys);
  const want = !next.has(key);
  if (shift && sel.anchor != null && shownKeys.includes(sel.anchor)) {
    const [a, b] = [shownKeys.indexOf(sel.anchor), shownKeys.indexOf(key)].sort((x, y) => x - y) as [number, number];
    for (const k of shownKeys.slice(a, b + 1)) {
      if (want) next.add(k);
      else next.delete(k);
    }
  } else if (want) next.add(key);
  else next.delete(key);
  return { keys: next, anchor: key };
}

/** The select-all box: everything shown on, or (if it already was) everything off. */
export function tableToggleAll(sel: TableSelection, shownKeys: readonly string[]): TableSelection {
  const every = shownKeys.length > 0 && shownKeys.every((k) => sel.keys.has(k));
  const next = new Set(sel.keys);
  for (const k of shownKeys) {
    if (every) next.delete(k);
    else next.add(k);
  }
  return { keys: next, anchor: null };
}

/** Drops selected rows that a new tab or query hid. */
export function tablePrune(sel: TableSelection, shownKeys: readonly string[]): TableSelection {
  const shown = new Set(shownKeys);
  const keys = new Set([...sel.keys].filter((k) => shown.has(k)));
  return keys.size === sel.keys.size ? sel : { keys, anchor: sel.anchor && shown.has(sel.anchor) ? sel.anchor : null };
}

/** The tri-state of a select-all box. */
export function tableTri(shownKeys: readonly string[], selected: ReadonlySet<string>): boolean | 'mixed' {
  const n = shownKeys.filter((k) => selected.has(k)).length;
  return n === 0 ? false : n === shownKeys.length ? true : 'mixed';
}

/* ── grid keyboard (APG grid) ───────────────────────────────────────────── */

export interface TableGridPos {
  row: number;
  col: number;
}

/**
 * Where an arrow, Home, End or Page key takes the roving focus. `colsIn(row)`
 * is how many stops a row has. Returns the same position for keys it ignores.
 */
export function tableGridMove(pos: TableGridPos, key: string, rowCount: number, colsIn: (row: number) => number, ctrl = false): TableGridPos {
  const lastRow = Math.max(0, rowCount - 1);
  const clampCol = (r: number, c: number) => Math.max(0, Math.min(Math.max(0, colsIn(r) - 1), c));
  const toRow = (r: number): TableGridPos => {
    const row = Math.max(0, Math.min(lastRow, r));
    return { row, col: clampCol(row, pos.col) };
  };
  switch (key) {
    case 'ArrowRight':
      return { row: pos.row, col: clampCol(pos.row, pos.col + 1) };
    case 'ArrowLeft':
      return { row: pos.row, col: clampCol(pos.row, pos.col - 1) };
    case 'ArrowDown':
      return toRow(pos.row + 1);
    case 'ArrowUp':
      return toRow(pos.row - 1);
    case 'PageDown':
      return toRow(pos.row + 5);
    case 'PageUp':
      return toRow(pos.row - 5);
    case 'Home':
      return ctrl ? { row: 0, col: 0 } : { row: pos.row, col: 0 };
    case 'End':
      return ctrl ? { row: lastRow, col: clampCol(lastRow, Infinity) } : { row: pos.row, col: clampCol(pos.row, Infinity) };
    default:
      return pos;
  }
}

/* ── small formatters ───────────────────────────────────────────────────── */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** "2022-08" to "Aug 2022". */
function tableMonthYear(ym: string): string {
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1] ?? ''} ${y}`;
}

/** "Aug 2022 – 2024": the narrow en dash with spaces, never an em dash. */
export function tableSpan(since: string, till: string): string {
  return `${tableMonthYear(since)} – ${till}`;
}

/** "3 contacts", "1 contact". */
export function tablePlural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/* ── media: clock, seek keys, rating keys, waveform, tag split ──────────── */

/** "84" to "1:24", "2892" to "48:12", "3720" to "1:02:00": tabular-figure friendly. */
export function tableClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const x = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`;
}

/**
 * Where a key moves an APG slider that scrubs a track of `dur` seconds from
 * `pos`: Left/Down and Right/Up step 5 s, Page keys 30 s, Home and End jump to
 * the ends. `null` for keys it ignores.
 */
export function tableSeekKey(key: string, pos: number, dur: number): number | null {
  let v: number | null = null;
  if (key === 'ArrowRight' || key === 'ArrowUp') v = pos + 5;
  else if (key === 'ArrowLeft' || key === 'ArrowDown') v = pos - 5;
  else if (key === 'PageUp') v = pos + 30;
  else if (key === 'PageDown') v = pos - 30;
  else if (key === 'Home') v = 0;
  else if (key === 'End') v = dur;
  return v == null ? null : Math.max(0, Math.min(dur, v));
}

/** A pointer at `x` over a track that spans `left` to `left + width`, as seconds. */
export function tableSeekAt(x: number, left: number, width: number, dur: number): number {
  return width > 0 ? Math.max(0, Math.min(1, (x - left) / width)) * dur : 0;
}

/** Where a key moves a radio group of 1 to `max` stars from `score`; `null` for other keys. */
export function tableRateKey(key: string, score: number, max = 5): number | null {
  if (key === 'ArrowRight' || key === 'ArrowUp') return Math.min(max, score + 1);
  if (key === 'ArrowLeft' || key === 'ArrowDown') return Math.max(1, score - 1);
  if (key === 'Home') return 1;
  if (key === 'End') return max;
  return null;
}

/** The bars of a waveform, 18 to 100 percent tall, steady for a given `seed` (the track's name). */
export function tableWave(seed: string, n = 56): number[] {
  let h = 7;
  const len = Math.max(1, seed.length);
  return Array.from({ length: n }, (_, i) => {
    h = (h * 31 + seed.charCodeAt(i % len)) % 997;
    const base = 0.35 + 0.65 * Math.abs(Math.sin(i / 5 + len));
    return Math.round(18 + 82 * base * (0.55 + (h % 45) / 100));
  });
}

/**
 * Which tags a cell shows and which sit behind the "+n": two, or one when the
 * first two are long. `n` forces a count.
 */
export function tableTagSplit<T extends string>(tags: readonly T[], n?: number): { shown: T[]; hidden: T[] } {
  const keep = n ?? ((tags[0] ?? '').length + (tags[1] ?? '').length > 15 ? 1 : 2);
  return { shown: tags.slice(0, keep), hidden: tags.slice(keep) };
}

/** The key `d` steps from `cur` in `keys`, wrapping round; `null` for an empty list. */
export function tableStepKey(keys: readonly string[], cur: string | null, d: number): string | null {
  if (!keys.length) return null;
  const i = cur == null ? -1 : keys.indexOf(cur);
  return keys[(((i + d) % keys.length) + keys.length) % keys.length] ?? null;
}

/* ── files: dates, sizes, links and uploads (file manager blocks) ───────── */

/** "2026-10-12" to "12 Oct 2026". */
export function tableDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1] ?? ''} ${y}`;
}

/** A size in megabytes as "1.8 MB", or "640 KB" below one megabyte (never less than 1 KB). */
export function tableFileSize(mb: number): string {
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(mb * 1000))} KB`;
}

/** "Q3 financial report" to "q3-financial-report": the tail of a share link. */
export function tableSlug(name: string, max = 40): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, max).replace(/-$/, '');
}

export interface TableUpload {
  /** The file's size in megabytes. */
  mb: number;
  /** How far along it is, 0 to 100. */
  pct: number;
}

/** The header line while files upload: "Uploading 2 files · 3.4 of 8 MB" (one unit, kilobytes under a megabyte). */
export function tableUploadLine(uploads: readonly TableUpload[]): string {
  const total = uploads.reduce((s, u) => s + u.mb, 0);
  const done = uploads.reduce((s, u) => s + (u.mb * u.pct) / 100, 0);
  const mb = total >= 1;
  const n = (v: number) => String(mb ? Math.round(v * 10) / 10 : Math.round(v * 1000));
  return `Uploading ${tablePlural(uploads.length, 'file', 'files')} · ${n(done)} of ${n(total)} ${mb ? 'MB' : 'KB'}`;
}

/**
 * The next progress of a simulated upload: a steady step plus a random one,
 * smaller for big files, capped at 100. `random` is 0 to 1 (inject it to test).
 */
export function tableUploadStep(pct: number, mb: number, random = Math.random()): number {
  return Math.min(100, pct + 6 + (random * 14) / Math.max(1, Math.log10(mb + 1) + 1));
}

/* ── dates and progress (project tables) ────────────────────────────────── */

/** Whole days since 1970-01-01 of an ISO date ("2026-11-20"), in UTC so a daylight-saving change never shifts a count. */
export function tableDayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
}

/** Days from `today` to `iso`: positive ahead, negative behind. */
export function tableDaysUntil(iso: string, today: string): number {
  return tableDayNumber(iso) - tableDayNumber(today);
}

/** "20 Nov 2026". */
export function tableFormatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1] ?? ''} ${y}`;
}

/** "20 Nov". */
export function tableShortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1] ?? ''}`;
}

/** The line under a deadline: "Shipped", "Today", "In 13 days" or "3 days ago". */
export function tableDueLine(due: string, today: string, shipped = false): string {
  if (shipped) return 'Shipped';
  const n = tableDaysUntil(due, today);
  if (n === 0) return 'Today';
  return n > 0 ? `In ${tablePlural(n, 'day', 'days')}` : `${tablePlural(-n, 'day', 'days')} ago`;
}

/** Whether an unfinished deadline is within `days` days (or already past). */
export function tableDueSoon(due: string, today: string, days = 7): boolean {
  return tableDaysUntil(due, today) <= days;
}

/** Progress as a whole percentage of ticked milestones. */
export function tablePercent(done: number, total: number): number {
  return total > 0 ? Math.round((Math.max(0, Math.min(total, done)) / total) * 100) : 0;
}

/** A date's place on a lane that runs `from` to `to`, in percent (below 0 or above 100 when outside it). */
export function tableLanePos(iso: string, from: string, to: string): number {
  const a = tableDayNumber(from);
  return ((tableDayNumber(iso) - a) / (tableDayNumber(to) - a)) * 100;
}

export interface TableLaneBar {
  /** Left edge in percent, clamped to the lane. */
  left: number;
  /** Width in percent, at least `minWidth`. */
  width: number;
  /** The bar begins before the lane: its left end is cut square. */
  clipStart: boolean;
  /** The bar runs past the lane: its right end is cut square. */
  clipEnd: boolean;
}

/** The bar of a start-to-due span on a lane, clamped to the lane's edges. */
export function tableLaneBar(start: string, due: string, from: string, to: string, minWidth = 1.5): TableLaneBar {
  const x = tableLanePos(start, from, to);
  const y = tableLanePos(due, from, to);
  const left = Math.max(0, x);
  const right = Math.min(100, y);
  return { left, width: Math.max(minWidth, right - left), clipStart: x < 0, clipEnd: y > 100 };
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const addMonths = (y: number, m: number, by: number): [number, number] => {
  const t = y * 12 + (m - 1) + by;
  return [Math.floor(t / 12), (t % 12) + 1];
};

/**
 * The window of a schedule lane around `today`: `quarter` is the calendar
 * quarter that holds it, `half` runs five months from two months before
 * (Sep to Jan on 7 Nov 2026). Returns the first day of the first month and
 * the first day after the last.
 */
export function tableLaneRange(today: string, kind: 'quarter' | 'half'): { from: string; to: string } {
  const [y, m] = today.split('-').map(Number) as [number, number];
  const [fy, fm] = kind === 'quarter' ? [y, Math.floor((m - 1) / 3) * 3 + 1] : addMonths(y, m, -2);
  const [ty, tm] = addMonths(fy, fm, kind === 'quarter' ? 3 : 5);
  return { from: `${fy}-${pad2(fm)}-01`, to: `${ty}-${pad2(tm)}-01` };
}

/** The first day of every month from `from` up to and including `to` ("2026-09-01", "2026-10-01", …). */
export function tableLaneMonths(from: string, to: string): string[] {
  const [y0, m0] = from.split('-').map(Number) as [number, number];
  const out: string[] = [];
  for (let i = 0; i < 48; i += 1) {
    const [y, m] = addMonths(y0, m0, i);
    const iso = `${y}-${pad2(m)}-01`;
    if (iso > to) break;
    out.push(iso);
  }
  return out;
}

/** "Sep" from "2026-09-01". */
export function tableMonthShort(iso: string): string {
  return MONTHS[Number(iso.split('-')[1]) - 1] ?? '';
}

/* ── groups and stepping (pipeline and peek blocks) ─────────────────────── */

export interface TableGroup<T> {
  key: string;
  /** The rows of this group that are shown (after tab, query and sort). */
  rows: T[];
  /** How many rows the group holds in all, shown or not. */
  total: number;
}

/**
 * Splits shown rows under their groups, in the order given. A group with no
 * rows at all (shown or not) is left out, so an empty stage does not draw a
 * heading; one that only the query emptied keeps its heading and its count.
 */
export function tableGroups<T>(shown: readonly T[], everyRow: readonly T[], order: readonly string[], groupOf: (row: T) => string): TableGroup<T>[] {
  const out: TableGroup<T>[] = [];
  for (const key of order) {
    const total = everyRow.filter((r) => groupOf(r) === key).length;
    if (total) out.push({ key, rows: shown.filter((r) => groupOf(r) === key), total });
  }
  return out;
}

/** The key `delta` steps from `current` in `keys`, wrapping at both ends; `null` when there are no keys. */
export function tableStep(keys: readonly string[], current: string | null, delta: number): string | null {
  if (!keys.length) return null;
  const i = current == null ? -1 : keys.indexOf(current);
  if (i < 0) return keys[delta > 0 ? 0 : keys.length - 1] ?? null;
  return keys[(i + delta + keys.length) % keys.length] ?? null;
}

/** What a deadline asks of you: `late` once past, `soon` within a week, `later` otherwise. */
export function tableDeadlineTone(due: string, today: string): 'late' | 'soon' | 'later' {
  const n = tableDaysUntil(due, today);
  return n < 0 ? 'late' : n <= 7 ? 'soon' : 'later';
}

/** A deadline in words: "Overdue by 3 days", "Due today", "Due in 4 days" or "Due 20 Nov 2026". */
export function tableDeadlineWords(due: string, today: string): string {
  const n = tableDaysUntil(due, today);
  if (n < 0) return `Overdue by ${tablePlural(-n, 'day', 'days')}`;
  if (n === 0) return 'Due today';
  if (n <= 7) return `Due in ${tablePlural(n, 'day', 'days')}`;
  return `Due ${tableFormatDate(due)}`;
}

function isoOf(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/** The deadlines a "Set date" menu offers, counted from `today`: the Friday of next week, the end of the month, of the quarter and of the next quarter. */
export function tableDeadlinePresets(today: string): { iso: string; label: string }[] {
  const [y, m] = today.split('-').map(Number) as [number, number, number];
  const dow = (new Date(tableDayNumber(today) * 864e5).getUTCDay() + 6) % 7; /* Monday is 0 */
  const nextFriday = tableDayNumber(today) - dow + 7 + 4;
  const monthEnd = (yy: number, mm: number) => isoOf(Date.UTC(yy, mm, 0));
  const q = Math.floor((m - 1) / 3);
  const endOfQuarter = (n: number) => {
    const idx = q + n;
    const yy = y + Math.floor(idx / 4);
    const mm = ((idx % 4) + 1) * 3;
    return monthEnd(yy, mm);
  };
  return [
    { iso: isoOf(nextFriday * 864e5), label: 'End of next week' },
    { iso: monthEnd(y, m), label: 'End of month' },
    { iso: endOfQuarter(0), label: 'End of quarter' },
    { iso: endOfQuarter(1), label: 'End of next quarter' },
  ];
}

/** Type-ahead for a menu: the index of the first label that starts with `typed`, looking on from `from`; -1 when none does. */
export function tableTypeahead(labels: readonly string[], typed: string, from = 0): number {
  const t = typed.toLowerCase();
  if (!t) return -1;
  const n = labels.length;
  for (let k = 0; k < n; k++) {
    const i = (from + k) % n;
    if ((labels[i] ?? '').toLowerCase().startsWith(t)) return i;
  }
  return -1;
}

/* ── holdings: figures, series and sparklines ───────────────────────────── */

export type TableHoldPeriod = 'd' | 'w' | 'm' | 'y';

/** Per period: its switch label, how it reads in a sentence, its column name and the points a line draws. */
export const TABLE_HOLD_PERIODS: Record<TableHoldPeriod, { label: string; words: string; head: string; points: number }> = {
  d: { label: '1D', words: 'today', head: 'Today', points: 8 },
  w: { label: '1W', words: 'this week', head: '1 week', points: 7 },
  m: { label: '1M', words: 'this month', head: '1 month', points: 22 },
  y: { label: '1Y', words: 'this year', head: '1 year', points: 26 },
};

const MINUS = '−';

/** A figure with thousands separators and a fixed number of decimals. */
export function tableNumber(n: number, decimals = 0): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Dollars with cents and a true minus sign; `signed` writes a plus on a gain. */
export function tableMoney(n: number, signed = false): string {
  return (n < 0 ? MINUS : signed ? '+' : '') + '$' + tableNumber(Math.abs(n), 2);
}

/** A percentage with its sign (a true minus, a plus on a gain, nothing on zero). */
export function tablePct(n: number, decimals = 1, signed = true): string {
  return (n < 0 ? MINUS : signed && n > 0 ? '+' : '') + tableNumber(Math.abs(n), decimals) + '%';
}

/** The next sort when a header is pressed, with the direction a new key starts in. */
export function tableNextSortFirst(cur: TableSort | null | undefined, key: string, first: TableSortDir = 'desc'): TableSort {
  return cur && cur.key === key ? { key, dir: cur.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: first };
}

/**
 * A deterministic walk from a period's open to today's close: the same seed
 * and period always draw the same line. The first point is the open, the last
 * the close.
 */
export function tableSeries(close: number, changePct: number, points: number, seed: number, salt = 0): number[] {
  const open = close / (1 + changePct / 100);
  const out: number[] = [];
  let s = seed * 9.7 + salt;
  for (let i = 0; i < points; i += 1) {
    const k = i / (points - 1);
    s = (s * 9301 + 49297) % 233280;
    const noise = (s / 233280 - 0.5) * Math.abs(close - open) * 0.9 * Math.sin(Math.PI * k);
    const flat = Math.abs(close - open) < close * 0.002 ? Math.sin(i * 1.7 + seed) * close * 0.004 * Math.sin(Math.PI * k) : 0;
    out.push(open + (close - open) * k + noise + flat);
  }
  out[points - 1] = close;
  out[0] = open;
  return out;
}

export interface TableSparkline {
  /** The path of the line in a `w` by `h` box. */
  d: string;
  /** The y of the first point, where the dotted baseline sits. */
  base: number;
  /** The last point, where the dot sits. */
  end: [number, number];
  /** Every point of the line. */
  xy: [number, number][];
}

/** Points to a line in a `w` by `h` box, padded so the stroke and the dot stay inside. */
export function tableSparkline(values: readonly number[], w = 88, h = 28): TableSparkline {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const xy = values.map((v, i): [number, number] => [2 + (i / (values.length - 1)) * (w - 4), 3 + (1 - (v - lo) / span) * (h - 6)]);
  return { d: tableLinePath(xy), base: xy[0]?.[1] ?? 0, end: xy[xy.length - 1] ?? [0, 0], xy };
}

/** Points to an SVG path. */
export function tableLinePath(xy: readonly (readonly [number, number])[]): string {
  return xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** `n` points laid evenly along a line, so two lines of different lengths can be blended. */
function tableResample(xy: readonly (readonly [number, number])[], n: number): [number, number][] {
  return Array.from({ length: n }, (_, k) => {
    const x = (k / (n - 1)) * (xy.length - 1);
    const i = Math.floor(x);
    const f = x - i;
    const p = xy[i] as readonly [number, number];
    const q = xy[Math.min(xy.length - 1, i + 1)] as readonly [number, number];
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  });
}

/** The line `k` (0 to 1) of the way from one line to another, both resampled to the target's length. */
export function tableMorphLine(from: readonly (readonly [number, number])[], to: readonly (readonly [number, number])[], k: number): [number, number][] {
  const n = to.length;
  const a = tableResample(from, n);
  const b = tableResample(to, n);
  return a.map((p, i): [number, number] => [p[0] + ((b[i] as [number, number])[0] - p[0]) * k, p[1] + ((b[i] as [number, number])[1] - p[1]) * k]);
}

export interface TableHoldingLike {
  shares: number;
  price: number;
  change: Record<TableHoldPeriod, number>;
}

/** What a holding is worth now. */
export function tableHoldingValue(h: { shares: number; price: number }): number {
  return h.shares * h.price;
}

/** The whole portfolio: its value, how much it moved over the period and the percentage. */
export function tableHoldingStats(rows: readonly TableHoldingLike[], period: TableHoldPeriod): { total: number; delta: number; pct: number } {
  const total = rows.reduce((a, h) => a + tableHoldingValue(h), 0);
  const prev = rows.reduce((a, h) => a + tableHoldingValue(h) / (1 + h.change[period] / 100), 0);
  return { total, delta: total - prev, pct: prev ? ((total - prev) / prev) * 100 : 0 };
}

/* ── cohort retention ───────────────────────────────────────────────────── */

/** One signup cohort: how many people it began with, and the share still active in each month since signup (month 0 first; later months not reached yet are missing). */
export interface TableCohort {
  size: number;
  kept: readonly number[];
}

/** The four boundaries between the six ramp steps (under 40, 40, 45, 50, 55, 60 or more). */
export const TABLE_COHORT_BOUNDS: readonly number[] = [40, 45, 50, 55, 60];

/** The ramp step 0 to 5 of a retention share. */
export function tableCohortStep(v: number, bounds: readonly number[] = TABLE_COHORT_BOUNDS): number {
  let i = 0;
  while (i < bounds.length && v >= (bounds[i] as number)) i++;
  return i;
}

/** The share still active in `month`, weighted by cohort size; `null` when no cohort has reached it. */
export function tableCohortAverage(list: readonly TableCohort[], month: number): number | null {
  const has = list.filter((c) => c.kept[month] !== undefined);
  const n = has.reduce((a, c) => a + c.size, 0);
  return n ? has.reduce((a, c) => a + (c.kept[month] as number) * c.size, 0) / n : null;
}

/** How many people a share of a cohort is. */
export function tableCohortPeople(size: number, share: number): number {
  return Math.round((size * share) / 100);
}

/** A share against its month's average, in whole points (positive: above). */
export function tableCohortDelta(share: number, average: number): number {
  return Math.round(share - average);
}

/** The diverging step 0 to 4 of a distance in points: 4 or more below, 2 below, within a point, 2 above, 4 or more above. */
export function tableCohortDeltaStep(d: number): number {
  return d <= -4 ? 0 : d <= -2 ? 1 : d < 2 ? 2 : d < 4 ? 3 : 4;
}

/** A distance in points with its sign always shown ("+4", "−2", "0"). */
export function tableCohortSigned(d: number): string {
  return d === 0 ? '0' : `${d > 0 ? '+' : '−'}${Math.abs(d)}`;
}

/** Whether `share` is the best of any cohort for `month` (needs at least two cohorts to compare). */
export function tableCohortBest(list: readonly TableCohort[], month: number, share: number): boolean {
  const has = list.filter((c) => c.kept[month] !== undefined);
  return has.length > 1 && has.every((c) => (c.kept[month] as number) <= share);
}

/** An SVG path through the points that exist: `values[i]` at `xs[i]`, `y` maps a value to its height. Missing values are skipped. */
export function tableCohortPath(xs: readonly number[], values: ReadonlyArray<number | null | undefined>, y: (v: number) => number): string {
  const pts: string[] = [];
  values.forEach((v, i) => {
    const x = xs[i];
    if (v == null || x === undefined) return;
    pts.push(`${pts.length ? 'L' : 'M'}${x.toFixed(1)},${y(v).toFixed(1)}`);
  });
  return pts.join(' ');
}

/**
 * Where a tooltip sits above the cell it describes: `anchor` is the cell's
 * centre (clamped to `[clipLeft, clipRight]` so a cell scrolled half out of
 * view still has its caret inside), `width` the tip's width and `host` the
 * width it may use. Returns the tip's left edge and the caret's offset in it.
 */
export function tableCohortTipPlace(anchor: number, width: number, host: number, clipLeft = 0, clipRight = host): { left: number; caret: number } {
  const cx = Math.max(clipLeft + 8, Math.min(clipRight - 8, anchor));
  const left = Math.max(4, Math.min(host - width - 4, cx - width / 2));
  return { left, caret: Math.max(10, Math.min(width - 10, cx - left)) };
}

/* ── brand marks (company and project tiles) ────────────────────────────── */

/** A company or product mark drawn as a full-bleed tile: one 24-unit glyph path on a brand colour. */
export interface TableBrandMark {
  /** The `d` of one glyph path in a 24 by 24 box. */
  path: string;
  /** The tile's fill (a colour or gradient). Defaults to the ink tile. */
  background?: string;
  /** The glyph's colour. Defaults to white (ink on a light tile). */
  color?: string;
  /** A white tile with a hairline instead of a brand fill. */
  light?: boolean;
}
