/**
 * State and maths of the filter blocks (calendar bar, table bar, chips,
 * selectable chips): one demo ledger, date presets and ranges, filter
 * conditions with their matching and wording, sorting and money formatting.
 * Framework-free and markup-free; the views live in the React and Vue
 * packages.
 */

/* ── dates ──────────────────────────────────────────────────────────────── */

export const FILTER_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
export const FILTER_MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

/** The demo "today" every preset is measured from. */
export const FILTER_TODAY = new Date(2026, 10, 7);
/** First day of the demo ledger. */
export const FILTER_LEDGER_START = new Date(2026, 7, 1);

const NARROW_SPACE = ' ';

export function filterAddDays(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

export function filterSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Whole days from the ledger start. */
export function filterDayIndex(date: Date): number {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((d.getTime() - FILTER_LEDGER_START.getTime()) / 864e5);
}

/** Inclusive number of days in a range. */
export function filterSpanDays(a: Date, b: Date): number {
  return filterDayIndex(b) - filterDayIndex(a) + 1;
}

export function filterFormatDay(date: Date, withYear = false): string {
  return `${FILTER_MONTHS[date.getMonth()]} ${date.getDate()}${withYear ? `, ${date.getFullYear()}` : ''}`;
}

/**
 * A range as text. `dash` is the separator: the views pass a narrow en dash
 * element's text; screen readers get the spoken form with `spoken: true`.
 */
export function filterFormatRange(a: Date, b: Date | null, opts: { spoken?: boolean; omitCurrentYear?: boolean } = {}): string {
  const dash = opts.spoken ? ' – ' : `${NARROW_SPACE}–${NARROW_SPACE}`;
  // `omitCurrentYear`: a range that ends in the ledger's own year drops the year ("Nov 1 – 7").
  const yearOf = (d: Date) => !(opts.omitCurrentYear && d.getFullYear() === FILTER_TODAY.getFullYear());
  if (!b || filterSameDay(a, b)) return filterFormatDay(a, yearOf(a));
  const sameYear = a.getFullYear() === b.getFullYear();
  if (sameYear && a.getMonth() === b.getMonth()) {
    return `${FILTER_MONTHS[a.getMonth()]} ${a.getDate()}${dash}${b.getDate()}${yearOf(b) ? `, ${b.getFullYear()}` : ''}`;
  }
  return `${filterFormatDay(a, !sameYear)}${dash}${filterFormatDay(b, yearOf(b))}`;
}

export function filterPlural(n: number, one: string, many: string): string {
  return `${Math.round(n).toLocaleString('en-US')} ${n === 1 ? one : many}`;
}

export interface FilterPreset {
  key: string;
  label: string;
  range: () => [Date, Date];
}

export const FILTER_PRESETS: readonly FilterPreset[] = [
  { key: 'today', label: 'Today', range: () => [FILTER_TODAY, FILTER_TODAY] },
  { key: 'yday', label: 'Yesterday', range: () => [filterAddDays(FILTER_TODAY, -1), filterAddDays(FILTER_TODAY, -1)] },
  { key: '7d', label: 'Last 7 days', range: () => [filterAddDays(FILTER_TODAY, -6), FILTER_TODAY] },
  { key: '30d', label: 'Last 30 days', range: () => [filterAddDays(FILTER_TODAY, -29), FILTER_TODAY] },
  { key: '90d', label: 'Last 90 days', range: () => [filterAddDays(FILTER_TODAY, -89), FILTER_TODAY] },
  { key: 'mon', label: 'This month', range: () => [new Date(2026, 10, 1), FILTER_TODAY] },
  { key: 'lmon', label: 'Last month', range: () => [new Date(2026, 9, 1), new Date(2026, 9, 31)] },
];

/** The preset a range equals, if any. */
export function filterPresetOf(a: Date, b: Date): FilterPreset | undefined {
  return FILTER_PRESETS.find((p) => {
    const [x, y] = p.range();
    return filterSameDay(x, a) && filterSameDay(y, b);
  });
}

export interface FilterRangeGuess {
  label: string;
  range: [Date, Date];
}

/** Reads a typed range ("last 14 days", "q3", "oct 3-12", "since sep") for the say-the-range card. */
export function filterParseRange(input: string): FilterRangeGuess[] {
  const q = input.trim().toLowerCase().replace(/\s+/g, ' ');
  const out: FilterRangeGuess[] = [];
  if (!q) return out;
  const monthIndex = (w: string | undefined) => (w ? FILTER_MONTHS.findIndex((m) => w.startsWith(m.toLowerCase())) : -1);
  const clip = (a: Date, b: Date): [Date, Date] => [a, b > FILTER_TODAY ? FILTER_TODAY : b];
  let r: RegExpMatchArray | null;

  if ((r = q.match(/^(?:(?:last|past) )?(\d+) ?(d|day|days|w|wk|week|weeks|m|mo|month|months)$/))) {
    const n = Number(r[1]);
    const unit = (r[2] as string)[0];
    if (unit === 'd' || unit === 'w') {
      const len = unit === 'd' ? n : n * 7;
      out.push({
        label: `Last ${filterPlural(n, unit === 'd' ? 'day' : 'week', unit === 'd' ? 'days' : 'weeks')}`,
        range: [filterAddDays(FILTER_TODAY, -len + 1), FILTER_TODAY],
      });
    } else {
      out.push({ label: `Last ${filterPlural(n, 'month', 'months')}`, range: [new Date(2026, 10 - n, 8), FILTER_TODAY] });
    }
  }
  if ((r = q.match(/^q([1-4])$/))) {
    const k = Number(r[1]);
    const a = new Date(2026, (k - 1) * 3, 1);
    if (a <= FILTER_TODAY) out.push({ label: `Q${k} 2026`, range: clip(a, new Date(2026, k * 3, 0)) });
  }
  if ((r = q.match(/^([a-z]+) (\d{1,2}) ?(?:-|–|to) ?(?:([a-z]+) )?(\d{1,2})$/)) && monthIndex(r[1]) >= 0) {
    const m1 = monthIndex(r[1]);
    const m2 = r[3] ? monthIndex(r[3]) : m1;
    if (m2 >= 0) {
      const a = new Date(2026, m1, Number(r[2]));
      const b = new Date(2026, m2, Number(r[4]));
      if (a <= FILTER_TODAY && b >= a) out.push({ label: 'Dates', range: clip(a, b) });
    }
  }
  if ((r = q.match(/^(\d{1,2}) ?(?:-|–|to) ?(\d{1,2}) ([a-z]+)$/)) && monthIndex(r[3]) >= 0) {
    const m = monthIndex(r[3]);
    const a = new Date(2026, m, Number(r[1]));
    const b = new Date(2026, m, Number(r[2]));
    if (a <= FILTER_TODAY && b >= a) out.push({ label: 'Dates', range: clip(a, b) });
  }
  if ((r = q.match(/^since ([a-z]+) ?(\d{1,2})?$/)) && monthIndex(r[1]) >= 0) {
    const a = new Date(2026, monthIndex(r[1]), Number(r[2] || 1));
    if (a <= FILTER_TODAY) out.push({ label: `Since ${filterFormatDay(a)}`, range: [a, FILTER_TODAY] });
  }
  if ((r = q.match(/^([a-z]{3,})$/)) && monthIndex(r[1]) >= 0) {
    const k = monthIndex(r[1]);
    const a = new Date(2026, k, 1);
    if (a <= FILTER_TODAY) out.push({ label: `${FILTER_MONTHS_LONG[k]} 2026`, range: clip(a, new Date(2026, k + 1, 0)) });
  }
  if (/^(this|last|prev(ious)?) week$/.test(q)) {
    const monday = filterAddDays(FILTER_TODAY, -((FILTER_TODAY.getDay() + 6) % 7));
    out.push(
      q.startsWith('this')
        ? { label: 'This week', range: [monday, FILTER_TODAY] }
        : { label: 'Last week', range: [filterAddDays(monday, -7), filterAddDays(monday, -1)] },
    );
  }
  return out;
}

/* ── the ledger ─────────────────────────────────────────────────────────── */

export type FilterTxType = 'income' | 'expense';
export type FilterTxStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';
export type FilterTxAttach = 'Receipt' | 'Invoice' | 'None';
export type FilterTxMethod = 'Card' | 'Transfer' | 'Direct debit';
export type FilterTxCategory = 'Software' | 'Travel' | 'Office' | 'Payroll' | 'Sales';

export interface FilterMerchant {
  /** Short name. */
  name: string;
  /** Long name for the long-text toggle. */
  long: string;
  category: FilterTxCategory;
  /** Registry key of the row icon. */
  icon: 'layers' | 'calendar' | 'bookmark' | 'user' | 'money' | 'card';
  type: FilterTxType;
  lo: number;
  hi: number;
}

export interface FilterTx {
  id: number;
  merchant: FilterMerchant;
  date: Date;
  type: FilterTxType;
  category: FilterTxCategory;
  status: FilterTxStatus;
  attach: FilterTxAttach;
  method: FilterTxMethod;
  amount: number;
}

const FILTER_MERCHANTS: readonly FilterMerchant[] = [
  { name: 'Figma', long: 'Figma organisation plan, annual seats for design', category: 'Software', icon: 'layers', type: 'expense', lo: 40, hi: 900 },
  { name: 'Linear', long: 'Linear business workspace with unlimited issues', category: 'Software', icon: 'layers', type: 'expense', lo: 30, hi: 400 },
  { name: 'Vercel', long: 'Vercel enterprise hosting and bandwidth overage', category: 'Software', icon: 'layers', type: 'expense', lo: 20, hi: 1200 },
  { name: 'Lufthansa', long: 'Lufthansa business class, Frankfurt to San Francisco', category: 'Travel', icon: 'calendar', type: 'expense', lo: 240, hi: 3800 },
  { name: 'Hotel Adlon', long: 'Hotel Adlon Kempinski Berlin, four nights', category: 'Travel', icon: 'calendar', type: 'expense', lo: 300, hi: 2400 },
  { name: 'WeWork', long: 'WeWork private office, Kurfürstendamm 11', category: 'Office', icon: 'bookmark', type: 'expense', lo: 900, hi: 4200 },
  { name: 'Staples', long: 'Staples office supplies and ergonomic chairs', category: 'Office', icon: 'bookmark', type: 'expense', lo: 15, hi: 700 },
  { name: 'Gusto', long: 'Gusto payroll run for the design and research team', category: 'Payroll', icon: 'user', type: 'expense', lo: 6000, hi: 18000 },
  { name: 'Acme Corp', long: 'Acme Corporation International Holdings Ltd.', category: 'Sales', icon: 'money', type: 'income', lo: 900, hi: 24000 },
  { name: 'Globex', long: 'Globex Engineering and Manufacturing Group', category: 'Sales', icon: 'money', type: 'income', lo: 600, hi: 16000 },
  { name: 'Initech', long: 'Initech Software Consulting Services LLC', category: 'Sales', icon: 'money', type: 'income', lo: 400, hi: 9000 },
  { name: 'Stripe payout', long: 'Stripe payout for card sales, batch settlement', category: 'Sales', icon: 'card', type: 'income', lo: 300, hi: 7000 },
];

/** Small deterministic generator so every render of the demo ledger is identical. */
export function filterSeeded(seed: number): () => number {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One ledger shared by the date, table and chip blocks. */
export function createFilterLedger(): FilterTx[] {
  const rnd = filterSeeded(7);
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)] as T;
  const weighted = <T,>(pairs: ReadonlyArray<readonly [T, number]>): T => {
    let r = rnd() * pairs.reduce((s, p) => s + p[1], 0);
    for (const [value, weight] of pairs) {
      r -= weight;
      if (r <= 0) return value;
    }
    return (pairs[0] as readonly [T, number])[0];
  };
  const out: FilterTx[] = [];
  for (let i = 0; i <= filterDayIndex(FILTER_TODAY); i++) {
    const date = filterAddDays(FILTER_LEDGER_START, i);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const n = weekend ? (rnd() < 0.4 ? 1 : 0) : 1 + Math.floor(rnd() * 2.6);
    for (let k = 0; k < n; k++) {
      const merchant = pick(FILTER_MERCHANTS);
      out.push({
        id: out.length,
        merchant,
        date,
        type: merchant.type,
        category: merchant.category,
        status: weighted<FilterTxStatus>([['Paid', 70], ['Pending', 15], ['Failed', 7], ['Refunded', 8]]),
        attach: weighted<FilterTxAttach>([['Receipt', 45], ['Invoice', 25], ['None', 30]]),
        method: weighted<FilterTxMethod>([['Card', 55], ['Transfer', 30], ['Direct debit', 15]]),
        amount: Math.round((merchant.lo + rnd() * rnd() * (merchant.hi - merchant.lo)) * 100) / 100,
      });
    }
  }
  return out;
}

/** Signed amount: income positive, expense negative. */
function filterSignedAmount(tx: FilterTx): number {
  return tx.type === 'income' ? tx.amount : -tx.amount;
}

export function filterNet(list: readonly FilterTx[]): number {
  return list.reduce((sum, tx) => sum + filterSignedAmount(tx), 0);
}

export function filterMoney(value: number, opts: { sign?: boolean; cents?: boolean } = {}): string {
  const abs = Math.abs(value);
  const body = opts.cents
    ? abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.round(abs).toLocaleString('en-US');
  const sign = value < 0 ? '−' : opts.sign ? '+' : '';
  return `${sign}$${body}`;
}

export interface FilterSort {
  key: 'new' | 'old' | 'hi' | 'lo';
  label: string;
  compare: (a: FilterTx, b: FilterTx) => number;
}

export const FILTER_SORTS: readonly FilterSort[] = [
  { key: 'new', label: 'Newest first', compare: (a, b) => b.date.getTime() - a.date.getTime() || b.id - a.id },
  { key: 'old', label: 'Oldest first', compare: (a, b) => a.date.getTime() - b.date.getTime() || a.id - b.id },
  { key: 'hi', label: 'Amount, high to low', compare: (a, b) => b.amount - a.amount },
  { key: 'lo', label: 'Amount, low to high', compare: (a, b) => a.amount - b.amount },
];

export function filterSearchMatches(tx: FilterTx, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    tx.merchant.name.toLowerCase().includes(q) ||
    tx.merchant.long.toLowerCase().includes(q) ||
    tx.category.toLowerCase().includes(q) ||
    tx.status.toLowerCase().includes(q)
  );
}

/* ── conditions ─────────────────────────────────────────────────────────── */

export type FilterFieldKey = 'status' | 'type' | 'cat' | 'attach' | 'method' | 'amount';
export type FilterOp = 'is' | 'not' | 'over' | 'under';

export interface FilterField {
  key: FilterFieldKey;
  label: string;
  /** Registry key of the field icon. */
  icon: string;
  values?: readonly string[];
  numeric?: boolean;
  get?: (tx: FilterTx) => string;
}

export const FILTER_FIELDS: readonly FilterField[] = [
  { key: 'status', label: 'Status', icon: 'checkc', values: ['Paid', 'Pending', 'Failed', 'Refunded'], get: (t) => t.status },
  { key: 'type', label: 'Type', icon: 'swap', values: ['Income', 'Expense'], get: (t) => (t.type === 'income' ? 'Income' : 'Expense') },
  { key: 'cat', label: 'Category', icon: 'tag', values: ['Sales', 'Software', 'Travel', 'Office', 'Payroll'], get: (t) => t.category },
  { key: 'attach', label: 'Attachment', icon: 'attach', values: ['Receipt', 'Invoice', 'None'], get: (t) => t.attach },
  { key: 'method', label: 'Method', icon: 'card', values: ['Card', 'Transfer', 'Direct debit'], get: (t) => t.method },
  { key: 'amount', label: 'Amount', icon: 'money', numeric: true },
];

export const FILTER_OPS: Record<'enum' | 'num', ReadonlyArray<{ value: FilterOp; label: string }>> = {
  enum: [{ value: 'is', label: 'is' }, { value: 'not', label: 'is not' }],
  num: [{ value: 'over', label: 'is over' }, { value: 'under', label: 'is under' }],
};

export interface FilterCondition {
  field: FilterFieldKey;
  op: FilterOp;
  values?: string[];
  amount?: number;
}

export function filterFieldOf(key: FilterFieldKey): FilterField {
  return FILTER_FIELDS.find((f) => f.key === key) as FilterField;
}

/** An unfinished condition (no values yet, no amount) never filters. */
function filterConditionMatches(tx: FilterTx, cond: FilterCondition | null | undefined): boolean {
  if (!cond) return true;
  const field = filterFieldOf(cond.field);
  if (field.numeric) {
    if (cond.amount == null) return true;
    return cond.op === 'over' ? tx.amount > cond.amount : tx.amount < cond.amount;
  }
  if (!cond.values || !cond.values.length) return true;
  const hit = cond.values.includes((field.get as (t: FilterTx) => string)(tx));
  return cond.op === 'not' ? !hit : hit;
}

export function filterApply(
  ledger: readonly FilterTx[],
  conditions: readonly FilterCondition[],
  query = '',
): FilterTx[] {
  return ledger.filter((tx) => filterSearchMatches(tx, query) && conditions.every((c) => filterConditionMatches(tx, c)));
}

/** How many rows a condition would leave once added or edited (the chips that show a count). */
export function filterCountWith(
  ledger: readonly FilterTx[],
  conditions: readonly FilterCondition[],
  candidate: FilterCondition,
  query = '',
): number {
  const rest = conditions.filter((c) => c.field !== candidate.field);
  return filterApply(ledger, [...rest, candidate], query).length;
}

function filterOpLabel(cond: FilterCondition): string {
  return [...FILTER_OPS.enum, ...FILTER_OPS.num].find((o) => o.value === cond.op)?.label ?? cond.op;
}

function filterValueText(cond: FilterCondition, opts: { short?: boolean } = {}): string {
  if (filterFieldOf(cond.field).numeric) return filterMoney(cond.amount ?? 0);
  const v = cond.values ?? [];
  if (opts.short && v.length > 2) return `${v[0]} +${v.length - 1}`;
  if (v.length < 3) return v.join(' or ');
  return `${v.slice(0, -1).join(', ')} or ${v[v.length - 1]}`;
}

/** "status is Pending or Failed": the sentence form and the chip's accessible name. */
export function filterConditionText(cond: FilterCondition): string {
  return `${filterFieldOf(cond.field).label.toLowerCase()} ${filterOpLabel(cond)} ${filterValueText(cond)}`;
}

/** Toggles a value in a condition, returning a new one. */
export function filterToggleValue(cond: FilterCondition, value: string): FilterCondition {
  const values = cond.values ?? [];
  return { ...cond, values: values.includes(value) ? values.filter((v) => v !== value) : [...values, value] };
}

export * from './selectable';
export * from './calendar';
