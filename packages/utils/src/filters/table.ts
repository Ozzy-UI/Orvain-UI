/**
 * State and maths of the Table filter blocks: the type switch with its counts
 * and totals, the status filter and display options of the refined bar, the
 * column-header sort of the Totals look and the saved views of the Views look.
 * Pure and markup-free: the React and Vue views own the elements. Builds on the
 * shared filter engine in ./index.
 */
import {
  filterApply,
  filterNet,
  filterSearchMatches,
  type FilterSort,
  type FilterTx,
  type FilterTxStatus,
} from './index';
import { filterSortOf, type FilterResultsModel } from './chips';

/* ── the type switch ───────────────────────────────────────────────────── */

/** All transactions, income or expenses. */
export type FilterTableType = 'all' | 'income' | 'expense';

export const FILTER_TABLE_TYPES: readonly FilterTableType[] = ['all', 'income', 'expense'];

function filterTableTypeMatches(tx: FilterTx, type: FilterTableType): boolean {
  return type === 'all' || tx.type === type;
}

/** The rows a search leaves for one type: what the switch's counts read. */
export function filterTableTypeRows(ledger: readonly FilterTx[], query: string, type: FilterTableType): FilterTx[] {
  return ledger.filter((tx) => filterSearchMatches(tx, query) && filterTableTypeMatches(tx, type));
}

export interface FilterTableTotal {
  type: FilterTableType;
  /** Rows of this type left by the search. */
  count: number;
  /** Their net: income positive, expenses negative. */
  value: number;
}

/** The three totals of the Totals look; searching rolls all three. */
export function filterTableTotals(ledger: readonly FilterTx[], query: string): FilterTableTotal[] {
  return FILTER_TABLE_TYPES.map((type) => {
    const rows = filterTableTypeRows(ledger, query, type);
    return { type, count: rows.length, value: filterNet(rows) };
  });
}

/* ── the refined bar: status filter and display ────────────────────────── */

export const FILTER_TABLE_STATUSES: readonly FilterTxStatus[] = ['Paid', 'Pending', 'Failed', 'Refunded'];

export type FilterTableDisplay = 'compact' | 'cents';
export const FILTER_TABLE_DISPLAYS: readonly FilterTableDisplay[] = ['compact', 'cents'];

export interface FilterTableQuery {
  type: FilterTableType;
  query: string;
  /** Empty means every status. */
  statuses?: readonly FilterTxStatus[];
  /** Only rows over this amount. */
  min?: number;
}

/** The rows under the bar. */
export function filterTableRows(ledger: readonly FilterTx[], q: FilterTableQuery): FilterTx[] {
  const statuses = q.statuses ?? [];
  const min = q.min ?? 0;
  return filterTableTypeRows(ledger, q.query, q.type).filter((tx) => (!statuses.length || statuses.includes(tx.status)) && tx.amount > min);
}

/** How many rows one status has under the current search and type: the Filter list's figures. */
export function filterTableStatusCount(ledger: readonly FilterTx[], query: string, type: FilterTableType, status: FilterTxStatus): number {
  return filterTableTypeRows(ledger, query, type).filter((tx) => tx.status === status).length;
}

/** Toggles a value in a set, keeping the order of `all`. */
export function filterTableToggle<T>(set: readonly T[], value: T, all: readonly T[]): T[] {
  const next = set.includes(value) ? set.filter((v) => v !== value) : [...set, value];
  return all.filter((v) => next.includes(v));
}

/* ── sorting ───────────────────────────────────────────────────────────── */

/** The message keys of the four named sorts: the list's row and the short form after the word Sort. */
export const FILTER_TABLE_SORT_TEXT = {
  new: { label: 'data.filterTable.sortNew', short: 'data.filterTable.sortNewShort' },
  old: { label: 'data.filterTable.sortOld', short: 'data.filterTable.sortOldShort' },
  hi: { label: 'data.filterTable.sortHi', short: 'data.filterTable.sortHiShort' },
  lo: { label: 'data.filterTable.sortLo', short: 'data.filterTable.sortLoShort' },
} as const satisfies Record<FilterSort['key'], { label: string; short: string }>;

/** The four named sorts, in the order the list shows them. */
export const FILTER_TABLE_SORT_KEYS: readonly FilterSort['key'][] = ['new', 'old', 'hi', 'lo'];

/* ── column-header sort ────────────────────────────────────────────────── */

export type FilterTableColumn = 'name' | 'status' | 'date' | 'amount';
export const FILTER_TABLE_COLUMNS: readonly FilterTableColumn[] = ['name', 'status', 'date', 'amount'];

export interface FilterTableColumnSort {
  key: FilterTableColumn;
  dir: 'asc' | 'desc';
}

export const FILTER_TABLE_DEFAULT_SORT: Readonly<FilterTableColumnSort> = { key: 'date', dir: 'desc' };

/** A click on a header: the same column turns its arrow, another starts ascending for words and descending for dates and money. */
export function filterTableColumnClick(sort: FilterTableColumnSort, key: FilterTableColumn): FilterTableColumnSort {
  if (sort.key === key) return { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' };
  return { key, dir: key === 'name' || key === 'status' ? 'asc' : 'desc' };
}

export function filterTableAriaSort(sort: FilterTableColumnSort, key: FilterTableColumn): 'ascending' | 'descending' | undefined {
  if (sort.key !== key) return undefined;
  return sort.dir === 'asc' ? 'ascending' : 'descending';
}

/** The comparison of a header sort; `name` reads the shown name, so long text sorts as it reads. */
export function filterTableColumnCompare(sort: FilterTableColumnSort, name: (tx: FilterTx) => string): (a: FilterTx, b: FilterTx) => number {
  const base: Record<FilterTableColumn, (a: FilterTx, b: FilterTx) => number> = {
    name: (a, b) => name(a).localeCompare(name(b)),
    status: (a, b) => a.status.localeCompare(b.status),
    date: (a, b) => a.date.getTime() - b.date.getTime() || a.id - b.id,
    amount: (a, b) => a.amount - b.amount,
  };
  const f = base[sort.key];
  return sort.dir === 'asc' ? f : (a, b) => f(b, a);
}

/** The rows to draw under a custom comparison, with the count, the rows beyond the limit and the net. */
export function filterTableResults(list: readonly FilterTx[], compare: (a: FilterTx, b: FilterTx) => number, limit = 5): FilterResultsModel {
  const sorted = [...list].sort(compare);
  const rows = sorted.slice(0, limit).map((tx) => ({ tx, ghost: false }));
  return { rows, count: list.length, more: Math.max(0, sorted.length - rows.length), net: filterNet(list) };
}

/** The rows to draw under one of the four named sorts. */
export function filterTableSortedResults(list: readonly FilterTx[], sort: FilterSort['key'], limit = 5): FilterResultsModel {
  return filterTableResults(list, filterSortOf(sort).compare, limit);
}

/* ── saved views ───────────────────────────────────────────────────────── */

export const FILTER_TABLE_AMOUNTS: readonly number[] = [0, 500, 2000];

export interface FilterTableViewState {
  type: FilterTableType;
  /** Only rows over this amount; 0 means any. */
  min: number;
  sort: FilterSort['key'];
}

export interface FilterTableView extends FilterTableViewState {
  id: string;
  name: string;
  /** All, Income and Expenses can be renamed or deleted never. */
  base?: boolean;
}

/** All, Income, Expenses and one of the owner's own. `names` carries the translated words. */
export function filterTableViews(names: { all: string; income: string; expenses: string; large: string }): FilterTableView[] {
  return [
    { id: 'all', name: names.all, type: 'all', min: 0, sort: 'new', base: true },
    { id: 'inc', name: names.income, type: 'income', min: 0, sort: 'new', base: true },
    { id: 'exp', name: names.expenses, type: 'expense', min: 0, sort: 'new', base: true },
    { id: 'big', name: names.large, type: 'expense', min: 2000, sort: 'hi' },
  ];
}

export function filterTableViewState(view: FilterTableViewState): FilterTableViewState {
  return { type: view.type, min: view.min, sort: view.sort };
}

/** The bar's amount or sort differs from the view it started from. */
export function filterTableViewDirty(view: FilterTableViewState, state: FilterTableViewState): boolean {
  return view.type !== state.type || view.min !== state.min || view.sort !== state.sort;
}

/** The rows a view holds before a search (what its tab counts). */
export function filterTableViewCount(ledger: readonly FilterTx[], view: FilterTableViewState): number {
  return ledger.filter((tx) => filterTableTypeMatches(tx, view.type) && tx.amount > view.min).length;
}

/** The rows under the bar for the working state and a search. */
export function filterTableViewRows(ledger: readonly FilterTx[], state: FilterTableViewState, query: string): FilterTx[] {
  return filterApply(ledger, [], query).filter((tx) => filterTableTypeMatches(tx, state.type) && tx.amount > state.min);
}

/** A name for a view saved from the working state: "Expenses over $2,000 by amount". */
export function filterTableViewTitle(
  state: FilterTableViewState,
  words: { everything: string; income: string; expenses: string; over: (amount: number) => string; byAmount: string; oldestFirst: string },
): string {
  return [
    state.type === 'income' ? words.income : state.type === 'expense' ? words.expenses : words.everything,
    state.min ? words.over(state.min) : '',
    state.sort === 'hi' ? words.byAmount : state.sort === 'old' ? words.oldestFirst : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Adds a view at the end. */
export function filterTableAddView(views: readonly FilterTableView[], view: FilterTableView): FilterTableView[] {
  return [...views, view];
}

/** A view's new name; an empty name keeps the old one. */
export function filterTableRenameView(views: readonly FilterTableView[], id: string, name: string): FilterTableView[] {
  return views.map((v) => (v.id === id ? { ...v, name: name.trim() || v.name } : v));
}

/** Deletes one of the owner's views (never a base view); `at` is where Undo puts it back. */
export function filterTableDeleteView(views: readonly FilterTableView[], id: string): { views: FilterTableView[]; gone: FilterTableView; at: number } | null {
  const at = views.findIndex((v) => v.id === id);
  const gone = views[at];
  if (!gone || gone.base) return null;
  return { views: views.filter((v) => v.id !== id), gone, at };
}

export function filterTableRestoreView(views: readonly FilterTableView[], view: FilterTableView, at: number): FilterTableView[] {
  const next = [...views];
  next.splice(Math.min(at, next.length), 0, view);
  return next;
}

/** The tab a key moves to (arrows wrap, Home and End jump); null for any other key. */
export function filterTableTabTarget(key: string, index: number, count: number): number | null {
  if (key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowLeft') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}
