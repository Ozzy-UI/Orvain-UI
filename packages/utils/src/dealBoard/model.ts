/**
 * The deal board engine behind the Deal board and Deal forecast blocks
 * (React + Vue). It is the task board's model with deals as the cards: the
 * same columns, order, keyboard lift, draft card and announcements, plus the
 * money (a total per stage), the close date, the probability and the deal
 * filters (owner, category, close date).
 *
 * A deal is a `TaskBoardTask` with extra fields: `title` is the company and
 * `number` the "#129". The stage a deal sits in is its `column`; the column's
 * `status` says which one is Won (`done`).
 */

import {
  TaskBoardModel,
  taskBoardAddDays,
  taskBoardDayOffset,
  type TaskBoardColumn,
  type TaskBoardDraft,
  type TaskBoardModelOptions,
  type TaskBoardMoveDetail,
  type TaskBoardTask,
} from '../taskBoard';
import { enDataDealBoard } from '../i18n/en/data';
import type { OrvainMessageKey, OrvainTranslate } from '../i18n/types';

/** Built-in logo marks for the monochrome logo tile (a deal without a `logo` image). */
export type DealBoardMark =
  | 'sun'
  | 'diamond'
  | 'box'
  | 'triangle'
  | 'ring'
  | 'grid'
  | 'globe'
  | 'quill'
  | 'rays'
  | 'orbit'
  | 'spark';

const DEAL_BOARD_MARKS: readonly DealBoardMark[] = [
  'sun',
  'diamond',
  'box',
  'triangle',
  'ring',
  'grid',
  'globe',
  'quill',
  'rays',
  'orbit',
  'spark',
];

export interface DealBoardStage extends TaskBoardColumn {
  /** Win probability of a deal that has none of its own (defaults by position: 10, 30, 60, 100). */
  probability?: number;
}

export interface DealBoardDeal extends TaskBoardTask {
  /** The deal's value. */
  amount: number;
  /** Own win probability, 0-100; unset = the stage's. */
  probability?: number | null;
  /** ISO day the deal is expected to close. */
  close?: string | null;
  /** Person id of the owner. */
  owner?: string;
  /** Person id of the customer-side contact. */
  contact?: string | null;
  /** Website ("northwind.io"). */
  website?: string | null;
  /** Category names, the first two show on the card. */
  categories?: string[];
  /** Files attached. */
  files?: number;
  /** Notes logged (calls, emails, meetings, notes). */
  notes?: number;
  /** ISO day it was won (cards in a Won stage). */
  wonOn?: string | null;
  /** Company logo image; without one the tile draws `mark`, or the initial. */
  logo?: string | null;
  mark?: DealBoardMark | null;
}

export type DealBoardCloseFilter = 'any' | 'month' | 'next' | 'late';

export interface DealBoardFilters {
  owners: string[];
  categories: string[];
  close: DealBoardCloseFilter;
}

export type DealBoardActivity = 'call' | 'email' | 'meeting' | 'note';
export const DEAL_BOARD_ACTIVITIES: readonly DealBoardActivity[] = ['call', 'email', 'meeting', 'note'];

export interface DealBoardMoveDetail extends Omit<TaskBoardMoveDetail, 'task'> {
  deal: DealBoardDeal;
}
export interface DealBoardAddDetail {
  deal: DealBoardDeal;
  stage: string;
  at: 'top' | 'end';
}
export interface DealBoardUpdateDetail {
  deal: DealBoardDeal;
  changes: Partial<DealBoardDeal>;
}
export interface DealBoardActionDetail {
  deal: DealBoardDeal;
  /** Contact: write to them. Website: open it. */
  action: 'contact' | 'website';
}

export interface DealBoardModelOptions {
  stages: DealBoardStage[];
  deals: DealBoardDeal[];
  people?: TaskBoardModelOptions['people'];
  /** The signed-in person: the Mine view, the default owner of a new deal. */
  me?: string;
  /** Categories the filter offers (defaults to the deals'). */
  categories?: string[];
  today?: string;
  locale?: string;
  /** ISO 4217 code of the amounts (default USD). */
  currency?: string;
  filters?: Partial<DealBoardFilters>;
  activeStage?: string;
  t: OrvainTranslate;
  announce?: (message: string) => void;
  onMove?: (detail: DealBoardMoveDetail) => void;
  onAdd?: (detail: DealBoardAddDetail) => void;
  onUpdate?: (detail: DealBoardUpdateDetail) => void;
  onFilterChange?: (filters: DealBoardFilters) => void;
}

const emptyDealBoardFilters = (): DealBoardFilters => ({ owners: [], categories: [], close: 'any' });

/** Probability of a deal in the 1st, 2nd, 3rd and Won stage when neither it nor the stage says. */
const STAGE_PROBABILITY = [10, 30, 60, 100];
const DEAL_BOARD_HOT = 70;

const NF: Record<string, Intl.NumberFormat> = {};
const nf = (key: string, make: () => Intl.NumberFormat) => (NF[key] ??= make());

/** "$24,000". */
function dealBoardFullMoney(value: number, locale = 'en-US', currency = 'USD'): string {
  return nf(`f|${locale}|${currency}`, () =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }),
  ).format(Math.round(value));
}
/** "$24k", "$92.5k", "$1.2M": the short form of a total. */
export function dealBoardMoney(value: number, locale = 'en-US', currency = 'USD'): string {
  if (Math.abs(value) < 1000) return dealBoardFullMoney(value, locale, currency);
  const out = nf(`c|${locale}|${currency}`, () =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 }),
  ).format(value);
  return /^en/i.test(locale) ? out.replace(/K\b/, 'k') : out;
}
/** "12k", "$1.5m", "9,600" typed into the draft, as a number. */
export function parseDealAmount(text: string): number {
  let raw = text.trim().toLowerCase().replace(/[$€£,\s]/g, '');
  let mult = 1;
  if (raw.endsWith('k')) {
    mult = 1e3;
    raw = raw.slice(0, -1);
  } else if (raw.endsWith('m')) {
    mult = 1e6;
    raw = raw.slice(0, -1);
  }
  const n = parseFloat(raw);
  return Number.isFinite(n) ? Math.round(n * mult) : 0;
}

const UTC = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
};
/** "Nov 6". */
function dealBoardDate(iso: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(UTC(iso));
}
/** "Nov 2026". */
export function dealBoardMonth(iso: string, locale = 'en-US'): string {
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(UTC(iso));
}
const monthIndex = (iso: string) => {
  const d = UTC(iso);
  return d.getUTCFullYear() * 12 + d.getUTCMonth();
};

export interface DealBoardClose {
  /** "Closes in 16d", "3d overdue", "Closes today". */
  text: string;
  late: boolean;
  /** "Dec 12". */
  date: string;
  /** "in 36d" / "3d overdue" (the details row after the date). */
  relative: string;
}

/** Close-date choices of the draft: next week, in 2 weeks, in 30 days, next quarter. */
export const DEAL_BOARD_CLOSE_CHOICES: readonly { days: number; key: OrvainMessageKey }[] = [
  { days: 7, key: 'data.dealBoard.nextWeek' },
  { days: 14, key: 'data.dealBoard.inTwoWeeks' },
  { days: 30, key: 'data.dealBoard.inThirtyDays' },
  { days: 90, key: 'data.dealBoard.nextQuarter' },
];

const wrapT =
  (t: OrvainTranslate): OrvainTranslate =>
  (key, values) => {
    const alt = key.replace('data.taskBoard.', 'data.dealBoard.') as OrvainMessageKey;
    return alt !== key && alt in enDataDealBoard ? t(alt, values) : t(key, values);
  };

export class DealBoardModel extends TaskBoardModel {
  protected override idPrefix = 'deal';
  /** The last deal that landed in Won: `seq` changes each time. */
  won: { id: string; amount: number; seq: number } | null = null;
  private df?: DealBoardFilters;
  private d: DealBoardModelOptions;
  private wonSeq = 0;

  constructor(options: DealBoardModelOptions) {
    super({
      columns: options.stages,
      tasks: options.deals,
      ...(options.people ? { people: options.people } : {}),
      ...(options.me ? { me: options.me } : {}),
      ...(options.today ? { today: options.today } : {}),
      ...(options.locale ? { locale: options.locale } : {}),
      ...(options.activeStage ? { activeColumn: options.activeStage } : {}),
      t: wrapT(options.t),
      ...(options.announce ? { announce: options.announce } : {}),
      onMove: (d) => options.onMove?.({ ...d, deal: d.task as DealBoardDeal }),
      onAdd: (d) => options.onAdd?.({ deal: d.task as DealBoardDeal, stage: d.column, at: d.at }),
      onUpdate: (d) => options.onUpdate?.({ deal: d.task as DealBoardDeal, changes: d.changes as Partial<DealBoardDeal> }),
    });
    this.d = options;
    this.df = { ...emptyDealBoardFilters(), ...options.filters };
    this.syncFocus();
  }
  /** New options from the component (callbacks, people, translator). */
  override configure(options: Partial<TaskBoardModelOptions>) {
    super.configure(options.t ? { ...options, t: wrapT(options.t) } : options);
  }
  configureDeals(options: Partial<DealBoardModelOptions>) {
    this.d = { ...this.d, ...options };
    const { t, announce, people, me, today, locale } = options;
    super.configure({
      ...(t ? { t: wrapT(t) } : {}),
      ...(announce ? { announce } : {}),
      ...(people ? { people } : {}),
      ...(me ? { me } : {}),
      ...(today ? { today } : {}),
      ...(locale ? { locale } : {}),
      onMove: (x) => this.d.onMove?.({ ...x, deal: x.task as DealBoardDeal }),
      onAdd: (x) => this.d.onAdd?.({ deal: x.task as DealBoardDeal, stage: x.column, at: x.at }),
      onUpdate: (x) => this.d.onUpdate?.({ deal: x.task as DealBoardDeal, changes: x.changes as Partial<DealBoardDeal> }),
    });
  }

  /* reading */
  deal(id: string): DealBoardDeal {
    return this.state.tasks[id] as DealBoardDeal;
  }
  get currency(): string {
    return this.d.currency ?? 'USD';
  }
  money(value: number): string {
    return dealBoardMoney(value, this.locale, this.currency);
  }
  fullMoney(value: number): string {
    return dealBoardFullMoney(value, this.locale, this.currency);
  }
  get dealFilters(): DealBoardFilters {
    return this.df ?? emptyDealBoardFilters();
  }
  override get tags(): string[] {
    if (this.d?.categories) return this.d.categories;
    const seen: string[] = [];
    Object.values(this.state.tasks).forEach((x) =>
      ((x as DealBoardDeal).categories ?? []).forEach((c) => !seen.includes(c) && seen.push(c)),
    );
    return seen;
  }
  /** Win probability in percent. */
  probability(id: string): number {
    const deal = this.deal(id);
    if (deal.probability != null) return deal.probability;
    const col = this.columnOf(id);
    const stage = this.column(col) as DealBoardStage | undefined;
    if (stage?.probability != null) return stage.probability;
    const i = this.o.columns.findIndex((c) => c.id === col);
    return this.isDone(id) ? 100 : (STAGE_PROBABILITY[Math.min(Math.max(i, 0), 2)] ?? 10);
  }
  /** Open and likely: 70% or more. */
  hot(id: string): boolean {
    return !this.isDone(id) && this.probability(id) >= DEAL_BOARD_HOT;
  }
  close(id: string): DealBoardClose | null {
    const iso = this.deal(id).close;
    if (!iso) return null;
    const n = taskBoardDayOffset(iso, this.today);
    const date = dealBoardDate(iso, this.locale);
    if (n < 0) {
      const text = this.t('data.dealBoard.overdue', { count: -n });
      return { text, late: true, date, relative: text };
    }
    if (n === 0) return { text: this.t('data.dealBoard.closesToday'), late: false, date, relative: this.t('data.dealBoard.today') };
    return {
      text: this.t('data.dealBoard.closesIn', { count: n }),
      late: false,
      date,
      relative: this.t('data.dealBoard.inDays', { count: n }),
    };
  }
  wonLabel(id: string): string {
    const iso = this.deal(id).wonOn ?? this.today;
    return this.t('data.dealBoard.wonOn', { date: dealBoardDate(iso, this.locale) });
  }
  dealsLabel(n: number): string {
    return this.t(n === 0 ? 'data.dealBoard.dealsNone' : n === 1 ? 'data.dealBoard.dealsOne' : 'data.dealBoard.dealsMany', { count: n });
  }
  /** Shown deals and their value in a stage. */
  stat(columnId: string): { n: number; total: number } {
    const v = this.visible(columnId);
    return { n: v.length, total: v.reduce((a, id) => a + (this.deal(id).amount || 0), 0) };
  }
  /** Everything shown, and what is still open (not Won). */
  summary(): { n: number; total: number; open: number } {
    return this.o.columns.reduce(
      (a, c) => {
        const s = this.stat(c.id);
        a.n += s.n;
        a.total += s.total;
        if (this.status(c.id) !== 'done') a.open += s.total;
        return a;
      },
      { n: 0, total: 0, open: 0 },
    );
  }
  /** The stage after this one, for the quick "next stage" action. */
  nextStage(columnId: string): DealBoardStage | null {
    const i = this.o.columns.findIndex((c) => c.id === columnId);
    return (this.o.columns[i + 1] as DealBoardStage | undefined) ?? null;
  }

  /* filters */
  override filtering(): boolean {
    const f = this.dealFilters;
    return !!(f.owners.length || f.categories.length || f.close !== 'any');
  }
  private closeOk(deal: DealBoardDeal): boolean {
    const f = this.dealFilters;
    if (f.close === 'any') return true;
    if (this.isDone(deal.id) || !deal.close) return false;
    if (f.close === 'late') return taskBoardDayOffset(deal.close, this.today) < 0;
    const diff = monthIndex(deal.close) - monthIndex(this.today);
    return f.close === 'month' ? diff === 0 : diff === 1;
  }
  override matches(task: TaskBoardTask): boolean {
    if (!this.df) return true;
    const deal = task as DealBoardDeal;
    const f = this.df;
    if (f.owners.length && !(deal.owner && f.owners.includes(deal.owner))) return false;
    if (f.categories.length && !(deal.categories ?? []).some((c) => f.categories.includes(c))) return false;
    return this.closeOk(deal);
  }
  setDealFilters(patch: Partial<DealBoardFilters>, silent = false) {
    this.df = { ...this.dealFilters, ...patch };
    this.emit();
    if (!silent) this.d.onFilterChange?.(this.df);
  }
  toggleDealFilter(kind: 'owners' | 'categories', value: string) {
    const list = this.dealFilters[kind];
    this.setDealFilters({ [kind]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] });
  }
  override clearFilters(announce = true) {
    this.setDealFilters(emptyDealBoardFilters());
    if (announce) this.say(this.t('data.taskBoard.filtersCleared', { count: Object.keys(this.state.tasks).length }));
  }
  /** The Forecast view: All deals, Mine, Closing this month, or none when the filters are something else. */
  view(): 'all' | 'mine' | 'month' | null {
    const f = this.dealFilters;
    if (!f.owners.length && f.close === 'any') return 'all';
    if (f.owners.length === 1 && f.owners[0] === this.me && f.close === 'any') return 'mine';
    if (!f.owners.length && f.close === 'month') return 'month';
    return null;
  }
  setView(view: 'all' | 'mine' | 'month') {
    this.setDealFilters({ owners: view === 'mine' && this.me ? [this.me] : [], close: view === 'month' ? 'month' : 'any' });
  }

  /* moving */
  private landing = true;
  private land(task: TaskBoardTask, from: string, to: string): TaskBoardTask {
    if (from === to) return task;
    const deal = { ...(task as DealBoardDeal), probability: null };
    if (this.status(to) === 'done') deal.wonOn = this.today;
    return deal;
  }
  /** A pointer drop or a menu move lands now; a keyboard step lands when the card is dropped. */
  protected override landTask(task: TaskBoardTask, from: string, to: string): TaskBoardTask {
    return this.landing ? this.land(task, from, to) : task;
  }
  override move(
    id: string,
    to: string,
    nb: { next?: string | null | undefined; prev?: string | null | undefined } = {},
    emit = true,
  ): string {
    const from = this.columnOf(id);
    if (emit && from !== to && this.status(to) === 'done' && this.status(from) !== 'done') this.markWon(id);
    this.landing = emit;
    try {
      return super.move(id, to, nb, emit);
    } finally {
      this.landing = true;
    }
  }
  private markWon(id: string) {
    this.won = { id, amount: this.deal(id).amount || 0, seq: ++this.wonSeq };
  }
  /** The keyboard-lifted card is about to be dropped: settle what the column change means. */
  private settleLift() {
    const id = this.state.lifted;
    if (!id || !this.snap) return;
    const from = Object.keys(this.snap).find((c) => this.snap![c]!.includes(id));
    const to = this.columnOf(id);
    if (!from || from === to) return;
    this.state = { ...this.state, tasks: { ...this.state.tasks, [id]: this.land(this.state.tasks[id]!, from, to) } };
    if (this.status(to) === 'done' && this.status(from) !== 'done') this.markWon(id);
  }
  override dropLifted() {
    this.settleLift();
    super.dropLifted();
  }
  override releaseLift() {
    this.settleLift();
    super.releaseLift();
  }
  protected override movedMessage(id: string, from: string, to: string): string {
    const company = this.state.tasks[id]!.title;
    if (from === to) return this.t('data.dealBoard.reordered', { company, stage: this.columnName(to) });
    return this.movedTo(id, to);
  }
  /** "Northwind moved to Won. Won total $62k, 3 deals." */
  movedTo(id: string, to: string): string {
    const s = this.stat(to);
    return this.t('data.dealBoard.moved', {
      company: this.state.tasks[id]!.title,
      stage: this.columnName(to),
      total: this.money(s.total),
      deals: this.dealsLabel(s.n),
    });
  }

  /* quick actions */
  logActivity(id: string, kind: DealBoardActivity) {
    const deal = this.deal(id);
    const notes = (deal.notes ?? 0) + 1;
    this.update(id, { notes } as Partial<TaskBoardTask>);
    this.say(
      this.t('data.dealBoard.logged', {
        kind: this.t(`data.dealBoard.activity.${kind}` as OrvainMessageKey),
        company: deal.title,
        count: notes,
      }),
    );
  }

  /* the draft card */
  protected override blank(column: string, at: 'top' | 'end', from: TaskBoardDraft['from']): TaskBoardDraft {
    return {
      ...super.blank(column, at, from),
      amount: '',
      owner: this.me ?? this.people[0]?.id ?? null,
      closeIn: 30,
    };
  }
  override toggleDraftAssignee() {
    /* deals have one owner: the draft's owner picker sets `owner` */
  }
  protected override draftToTask(d: TaskBoardDraft, id: string, num: number): TaskBoardTask {
    const company = d.title.trim();
    const marks = DEAL_BOARD_MARKS;
    const deal: DealBoardDeal = {
      id,
      number: num,
      column: d.column,
      title: company,
      amount: parseDealAmount(d.amount ?? ''),
      close: taskBoardAddDays(this.today, d.closeIn ?? 30),
      ...(d.owner ? { owner: d.owner } : {}),
      contact: null,
      website: `${company.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`,
      categories: [],
      files: 0,
      notes: 0,
      mark: marks[company.length % marks.length] ?? null,
      assignees: [],
    };
    if (this.status(d.column) === 'done') deal.wonOn = this.today;
    return deal;
  }
  protected override addedMessage(d: TaskBoardDraft, task: TaskBoardTask): string {
    const s = this.stat(d.column);
    return this.t('data.dealBoard.added', {
      company: task.title,
      amount: this.fullMoney((task as DealBoardDeal).amount),
      stage: this.columnName(d.column),
      total: this.money(s.total),
    });
  }
}
