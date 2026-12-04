/**
 * State and maths of the Chips filter blocks (removable tokens, the
 * three-step Add filter card, the live preview, the sentence form). Pure and
 * markup-free: the React and Vue views own the elements, this owns what the
 * tokens say, how many rows a candidate would leave and where the flow goes
 * next. Builds on the shared filter engine in ./index.
 */
import {
  filterApply,
  filterFieldOf,
  filterMoney,
  FILTER_FIELDS,
  FILTER_OPS,
  type FilterCondition,
  type FilterField,
  type FilterFieldKey,
  type FilterOp,
  type FilterSort,
  type FilterTx,
  type FilterTxStatus,
  FILTER_SORTS,
  filterNet,
} from './index';
import type { OrvainTranslate } from '../i18n';

/* ── modes and long text ────────────────────────────────────────────────── */

/** Refined tokens, tokens with a live preview of the list, or one sentence. */
export type FilterChipsMode = 'refined' | 'preview' | 'sentence';
/** The sentence's "Showing ..." scope. */
export type FilterTypeScope = 'all' | 'income' | 'expense';

export const FILTER_TYPE_SCOPES: ReadonlyArray<{ value: FilterTypeScope; label: string }> = [
  { value: 'all', label: 'all transactions' },
  { value: 'income', label: 'income' },
  { value: 'expense', label: 'expenses' },
];

/** The two pinned fields of the refined tokens: unset until they get a value. */
export const FILTER_PINNED: readonly FilterFieldKey[] = ['status', 'attach'];
/** Common amounts, one tap away. */
export const FILTER_QUICK_AMOUNTS: readonly number[] = [100, 500, 2000, 10000];
/** Rows shown under the bar. */
export const FILTER_RESULT_ROWS = 5;
/** The long-text toggle multiplies money by this, so wide figures show up. */
const FILTER_LONG_SCALE = 517;

const FILTER_LONG_VALUES: Readonly<Record<string, string>> = {
  Software: 'Software subscriptions and licences',
  Travel: 'Travel, lodging and conference fees',
  'Direct debit': 'Direct debit from the operating account',
};

function filterShownValue(value: string, long = false): string {
  return (long && FILTER_LONG_VALUES[value]) || value;
}

export function filterShownMoney(value: number, long = false, opts: { sign?: boolean; cents?: boolean } = {}): string {
  return filterMoney(long ? value * FILTER_LONG_SCALE : value, opts);
}

/** A typed amount ("1,200", "$500") as dollars; null when it holds no number. */
export function filterParseAmount(raw: string, long = false): number | null {
  const n = parseFloat(raw.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(n)) return null;
  return long ? n / FILTER_LONG_SCALE : n;
}

/** The text of a typed amount shown back in the field. */
export function filterAmountInput(amount: number | null, long = false): string {
  return amount == null ? '' : String(long ? amount * FILTER_LONG_SCALE : amount);
}

/* ── the words of a condition ───────────────────────────────────────────── */

export interface FilterTextOptions {
  /** "Paid +2" when more than two values. */
  short?: boolean;
  long?: boolean;
  /** The joining word (a translation of "or"). */
  or?: string;
}

/** The value part: "Pending or Failed", "Paid +2", "$500". */
export function filterConditionValue(cond: FilterCondition, opts: FilterTextOptions = {}): string {
  const or = opts.or ?? 'or';
  if (filterFieldOf(cond.field).numeric) return filterShownMoney(cond.amount ?? 0, opts.long);
  const v = (cond.values ?? []).map((x) => filterShownValue(x, opts.long));
  if (opts.short && v.length > 2) return `${v[0]} +${v.length - 1}`;
  if (v.length < 3) return v.join(` ${or} `);
  return `${v.slice(0, -1).join(', ')} ${or} ${v[v.length - 1]}`;
}

/* ── the state of a chips block ─────────────────────────────────────────── */

export interface FilterChipsState {
  conditions: FilterCondition[];
  /** Only the sentence form scopes by type. */
  scope: FilterTypeScope;
  query: string;
}

export function filterChipsInitial(mode: FilterChipsMode): FilterChipsState {
  return {
    conditions:
      mode === 'sentence'
        ? [
            { field: 'status', op: 'is', values: ['Pending', 'Failed'] },
            { field: 'amount', op: 'over', amount: 500 },
          ]
        : [{ field: 'status', op: 'is', values: ['Paid'] }],
    // The sentence starts on expenses, like the design; Clear all widens it back to everything.
    scope: mode === 'sentence' ? 'expense' : 'all',
    query: '',
  };
}

function scoped(list: FilterTx[], mode: FilterChipsMode, scope: FilterTypeScope): FilterTx[] {
  return mode === 'sentence' && scope !== 'all' ? list.filter((t) => t.type === scope) : list;
}

/** The rows the active tokens leave. */
export function filterChipsRows(ledger: readonly FilterTx[], state: FilterChipsState, mode: FilterChipsMode, conditions: readonly FilterCondition[] = state.conditions): FilterTx[] {
  return scoped(filterApply(ledger, conditions, state.query), mode, state.scope);
}

/** How many rows a candidate would leave if it replaced its field's token (or the one being edited). */
export function filterChipsCountWith(
  ledger: readonly FilterTx[],
  state: FilterChipsState,
  mode: FilterChipsMode,
  candidate: FilterCondition,
  editing: FilterCondition | null = null,
): number {
  const rest = state.conditions.filter((c) => c !== editing && c.field !== candidate.field);
  return filterChipsRows(ledger, state, mode, [...rest, candidate]).length;
}

/** The same rows without the field of a candidate (the list the preview fades from). */
export function filterChipsBase(ledger: readonly FilterTx[], state: FilterChipsState, mode: FilterChipsMode, candidate: FilterCondition): FilterTx[] {
  return filterChipsRows(ledger, state, mode, state.conditions.filter((c) => c.field !== candidate.field));
}

/** Rows per scope, for the sentence's "Showing" list. */
export function filterChipsScopeCount(ledger: readonly FilterTx[], state: FilterChipsState, scope: FilterTypeScope): number {
  const list = filterApply(ledger, state.conditions, state.query);
  return scope === 'all' ? list.length : list.filter((t) => t.type === scope).length;
}

/** Add a condition or replace one (the one being edited, else the one on the same field). `at` is where it landed. */
export function filterChipsApply(conditions: readonly FilterCondition[], cond: FilterCondition, editIndex: number | null): { conditions: FilterCondition[]; at: number } {
  const next = [...conditions];
  if (editIndex != null) {
    next[editIndex] = cond;
    return { conditions: next, at: editIndex };
  }
  const same = next.findIndex((c) => c.field === cond.field);
  if (same >= 0) {
    next[same] = cond;
    return { conditions: next, at: same };
  }
  next.push(cond);
  return { conditions: next, at: next.length - 1 };
}

/** Remove a token; `focus` is the neighbour that takes focus (-1: the Add button). */
export function filterChipsRemove(conditions: readonly FilterCondition[], index: number): { conditions: FilterCondition[]; focus: number } {
  const next = conditions.filter((_, i) => i !== index);
  return { conditions: next, focus: next.length ? Math.min(index, next.length - 1) : -1 };
}

/** The pinned fields that still have no token. */
export function filterChipsUnset(conditions: readonly FilterCondition[], pinned: readonly FilterFieldKey[]): FilterFieldKey[] {
  const set = new Set(conditions.map((c) => c.field));
  return pinned.filter((k) => !set.has(k));
}

/** How many filters "Clear all" counts: the tokens, plus a narrowed scope in the sentence. */
export function filterChipsActiveCount(state: FilterChipsState, mode: FilterChipsMode): number {
  return state.conditions.length + (mode === 'sentence' && state.scope !== 'all' ? 1 : 0);
}

/* ── the results under the bar ──────────────────────────────────────────── */

export const FILTER_STATUS_TONE: Readonly<Record<FilterTxStatus, 'ok' | 'warn' | 'err' | 'neutral'>> = {
  Paid: 'ok',
  Pending: 'warn',
  Failed: 'err',
  Refunded: 'neutral',
};

export interface FilterResultRow {
  tx: FilterTx;
  /** Faded: it would go if the previewed filter were applied. */
  ghost: boolean;
}

export interface FilterResultsModel {
  rows: FilterResultRow[];
  /** How many rows the list has (the preview's, when previewing). */
  count: number;
  /** Rows beyond the ones shown. */
  more: number;
  net: number;
}

export function filterSortOf(key: FilterSort['key'] = 'new'): FilterSort {
  return FILTER_SORTS.find((s) => s.key === key) as FilterSort;
}

/** The rows to draw: the list, or (previewing) the unfiltered base with the rows that would go faded. */
export function filterResults(list: readonly FilterTx[], opts: { base?: readonly FilterTx[] | null; limit?: number; sort?: FilterSort['key'] } = {}): FilterResultsModel {
  const cmp = filterSortOf(opts.sort).compare;
  const limit = opts.limit ?? FILTER_RESULT_ROWS;
  const sorted = [...(opts.base ?? list)].sort(cmp);
  const keep = opts.base ? new Set(list.map((t) => t.id)) : null;
  const rows = sorted.slice(0, limit).map((tx) => ({ tx, ghost: !!keep && !keep.has(tx.id) }));
  return { rows, count: list.length, more: Math.max(0, sorted.length - rows.length), net: filterNet(list) };
}

/** A row's second line: "Software · Card · receipt". */
export function filterRowMeta(tx: FilterTx): string {
  return `${tx.category} · ${tx.method}${tx.attach !== 'None' ? ` · ${tx.attach.toLowerCase()}` : ''}`;
}

/* ── the add / edit flow: field, then operator, then value ──────────────── */

export type FilterFlowStep = 1 | 2 | 3;

export interface FilterFlowState {
  step: FilterFlowStep;
  field: FilterFieldKey | null;
  op: FilterOp | null;
  values: string[];
  amount: number | null;
}

/** A new flow starts at the field; editing a token starts at its value. */
export function filterFlowStart(start?: FilterCondition | null): FilterFlowState {
  if (!start) return { step: 1, field: null, op: null, values: [], amount: null };
  return { step: 3, field: start.field, op: start.op, values: [...(start.values ?? [])], amount: start.amount ?? null };
}

/** Fields that can still be added (a field already in use is hidden unless it is the one being edited). */
export function filterFlowFields(exclude: readonly FilterFieldKey[], editing?: FilterFieldKey | null): FilterField[] {
  return FILTER_FIELDS.filter((f) => !exclude.includes(f.key) || f.key === editing);
}

export function filterFlowOps(field: FilterFieldKey): ReadonlyArray<{ value: FilterOp; label: string }> {
  return filterFieldOf(field).numeric ? FILTER_OPS.num : FILTER_OPS.enum;
}

export function filterFlowPickField(s: FilterFlowState, field: FilterFieldKey): FilterFlowState {
  return { step: 2, field, op: filterFlowOps(field)[0]!.value, values: [], amount: null };
}

export function filterFlowPickOp(s: FilterFlowState, op: FilterOp): FilterFlowState {
  return { ...s, op, step: 3 };
}

export function filterFlowBack(s: FilterFlowState): FilterFlowState {
  return s.step === 1 ? s : { ...s, step: (s.step - 1) as FilterFlowStep };
}

export function filterFlowToggle(s: FilterFlowState, value: string): FilterFlowState {
  return { ...s, values: s.values.includes(value) ? s.values.filter((v) => v !== value) : [...s.values, value] };
}

export function filterFlowSetAmount(s: FilterFlowState, amount: number | null): FilterFlowState {
  return { ...s, amount };
}

/** What the flow would apply, with the values replaced when previewing a hovered row. */
export function filterFlowCandidate(s: FilterFlowState, values: readonly string[] = s.values): FilterCondition {
  const cond: FilterCondition = { field: s.field as FilterFieldKey, op: s.op as FilterOp };
  if (filterFieldOf(cond.field).numeric) {
    if (s.amount != null) cond.amount = s.amount;
  } else cond.values = [...values];
  return cond;
}

export function filterFlowCanApply(s: FilterFlowState): boolean {
  if (!s.field || !s.op) return false;
  return filterFieldOf(s.field).numeric ? s.amount != null : s.values.length > 0;
}

/** The values with one more in them: what a hovered or active row would give. */
export function filterFlowWith(s: FilterFlowState, value: string): string[] {
  return s.values.includes(value) ? s.values : [...s.values, value];
}

/* ── words, through the translator ──────────────────────────────────────── */

const FIELD_KEYS = {
  status: 'data.filterChips.fieldStatus',
  type: 'data.filterChips.fieldType',
  cat: 'data.filterChips.fieldCat',
  attach: 'data.filterChips.fieldAttach',
  method: 'data.filterChips.fieldMethod',
  amount: 'data.filterChips.fieldAmount',
} as const;
const OP_KEYS = {
  is: 'data.filterChips.opIs',
  not: 'data.filterChips.opNot',
  over: 'data.filterChips.opOver',
  under: 'data.filterChips.opUnder',
} as const;
const SCOPE_KEYS = {
  all: 'data.filterChips.scopeAll',
  income: 'data.filterChips.scopeIncome',
  expense: 'data.filterChips.scopeExpense',
} as const;

export interface FilterChipText {
  field: (key: FilterFieldKey) => string;
  op: (op: FilterOp) => string;
  scope: (scope: FilterTypeScope) => string;
  value: (cond: FilterCondition, short?: boolean) => string;
  /** "status is Pending or Failed": the sentence clause and the token's accessible name. */
  condition: (cond: FilterCondition) => string;
  option: (value: string) => string;
  money: (value: number, opts?: { sign?: boolean; cents?: boolean }) => string;
  name: (tx: FilterTx) => string;
}

/** The words of the chips blocks in the active language (field and operator names are translated; values are data). */
export function filterChipText(t: OrvainTranslate, long = false): FilterChipText {
  const field = (key: FilterFieldKey) => t(FIELD_KEYS[key]);
  const op = (o: FilterOp) => t(OP_KEYS[o]);
  const value = (cond: FilterCondition, short = false) => filterConditionValue(cond, { short, long, or: t('data.filterChips.or') });
  return {
    field,
    op,
    scope: (s) => t(SCOPE_KEYS[s]),
    value,
    condition: (cond) => `${field(cond.field).toLowerCase()} ${op(cond.op)} ${value(cond)}`,
    option: (v) => filterShownValue(v, long),
    money: (v, opts) => filterShownMoney(v, long, opts),
    name: (tx) => (long ? tx.merchant.long : tx.merchant.name),
  };
}
