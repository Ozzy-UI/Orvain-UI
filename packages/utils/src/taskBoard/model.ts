/**
 * The task board engine shared by the Task board, Sprint pipeline and
 * Task board, ink blocks (React + Vue).
 *
 * Framework-free state: columns, the order of the cards in each, filters, the
 * keyboard lift (Space picks a card up, arrows move it, Space drops, Escape
 * cancels), the add-task draft card and the quick actions. The components
 * render from `model.state` and call the methods; every change they need to
 * know about goes out through the callbacks (`onMove`, `onAdd`, `onUpdate`,
 * `onFilterChange`), every announcement through `announce`.
 *
 * Dates are ISO days (`2026-11-06`). `today` pins the board's "today" so the
 * due labels (Today, Tomorrow, Tue, "2d late") are stable in tests and demos.
 */

import type { OrvainTranslate } from '../i18n/types';

export type TaskBoardPriority = 'urgent' | 'high' | 'medium' | 'low';
/** Drives the column's status glyph (dashed, half, three-quarter, done). */
export type TaskBoardStatus = 'todo' | 'doing' | 'review' | 'done';
export type TaskBoardView = 'all' | 'mine' | 'urgent';

export interface TaskBoardColumn {
  id: string;
  name: string;
  /** Glyph and the column's role; `done` quiets its cards down. Defaults by position. */
  status?: TaskBoardStatus;
  /** Work-in-progress limit: the count reads "3/3" and goes amber over it. */
  limit?: number;
}

export interface TaskBoardPerson {
  id: string;
  name: string;
  /** Face image. */
  src?: string;
  /** Or one of the Avatar personas. */
  persona?: string;
}

export interface TaskBoardTask {
  id: string;
  /** Shown as "#149". */
  number?: number;
  /** Column id. */
  column: string;
  title: string;
  description?: string;
  priority?: TaskBoardPriority | null;
  /** Area tag ("Backend"), a dot text tag on the card. */
  tag?: string | null;
  /** Kind ("Bug", "Feature", "Chore"), a filled dot text tag. */
  kind?: string | null;
  subtasks?: { done: number; total: number };
  /** Person ids. */
  assignees?: string[];
  comments?: number;
  links?: number;
  cover?: { src: string; alt?: string } | null;
  /** ISO day the task is due. */
  due?: string | null;
  /** ISO day it was finished (shown on cards in a done column). */
  doneOn?: string | null;
  /** Why it is blocked: a hatched edge and the reason. */
  blocked?: string | null;
}

export interface TaskBoardFilters {
  priorities: TaskBoardPriority[];
  assignees: string[];
  tags: string[];
  query: string;
  view: TaskBoardView;
  urgentOnly: boolean;
}

export interface TaskBoardMoveDetail {
  task: TaskBoardTask;
  from: string;
  to: string;
  /** Index in the destination column (all its tasks, filtered or not). */
  index: number;
  /** Every column's task ids after the move. */
  order: Record<string, string[]>;
}

export interface TaskBoardAddDetail {
  task: TaskBoardTask;
  column: string;
  /** Added at the top of the column (header +) or at its end. */
  at: 'top' | 'end';
}

export interface TaskBoardUpdateDetail {
  task: TaskBoardTask;
  changes: Partial<TaskBoardTask>;
}

export interface TaskBoardDraft {
  column: string;
  at: 'top' | 'end';
  title: string;
  priority: TaskBoardPriority | null;
  assignees: string[];
  due: string | null;
  tag: string | null;
  /** What opened it, so closing can hand focus back. */
  from: 'head' | 'row' | 'new';
  /** Deal board: the amount as typed ("12k"). */
  amount?: string;
  /** Deal board: the owner's person id. */
  owner?: string | null;
  /** Deal board: days from today to the close date. */
  closeIn?: number | null;
}

export interface TaskBoardCallbacks {
  onMove?: (detail: TaskBoardMoveDetail) => void;
  onAdd?: (detail: TaskBoardAddDetail) => void;
  onUpdate?: (detail: TaskBoardUpdateDetail) => void;
  onFilterChange?: (filters: TaskBoardFilters) => void;
}

export interface TaskBoardModelOptions extends TaskBoardCallbacks {
  columns: TaskBoardColumn[];
  tasks: TaskBoardTask[];
  people?: TaskBoardPerson[];
  /** The signed-in person: "Assign to me", the Mine view. */
  me?: string;
  /** Tags offered by the draft and the tag filter (defaults to the tasks' tags). */
  tags?: string[];
  /** ISO day of "today". Defaults to the real today. */
  today?: string;
  locale?: string;
  filters?: Partial<TaskBoardFilters>;
  /** Column shown first on a phone. */
  activeColumn?: string;
  /** Columns folded on a phone (ink). */
  collapsed?: string[];
  t: OrvainTranslate;
  announce?: (message: string) => void;
  /** First number given to a new task (defaults to one past the highest). */
  nextNumber?: number;
}

export const TASK_BOARD_PRIORITIES: readonly TaskBoardPriority[] = ['urgent', 'high', 'medium', 'low'];
/** Bars lit per priority (of three). */
export const TASK_BOARD_PRIORITY_BARS: Record<TaskBoardPriority, number> = { urgent: 3, high: 3, medium: 2, low: 1 };
const STATUS_BY_INDEX: TaskBoardStatus[] = ['todo', 'doing', 'review', 'done'];

const emptyTaskBoardFilters = (): TaskBoardFilters => ({
  priorities: [],
  assignees: [],
  tags: [],
  query: '',
  view: 'all',
  urgentOnly: false,
});

/* ── days ──────────────────────────────────────────────────────────────── */

const DAY = 86_400_000;
const parseDay = (iso: string): number => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};
/** Today as an ISO day in local time. */
export const taskBoardToday = (now = new Date()): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
/** Whole days from `today` to `iso` (negative = past). */
export const taskBoardDayOffset = (iso: string, today: string): number => Math.round((parseDay(iso) - parseDay(today)) / DAY);
/** `today` plus `days`, as an ISO day. */
export const taskBoardAddDays = (today: string, days: number): string => {
  const d = new Date(parseDay(today) + days * DAY);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
};

/** Today / Tomorrow / Yesterday, the weekday within a week, else "Nov 13". */
function taskBoardDayLabel(iso: string, today: string, t: OrvainTranslate, locale = 'en-US'): string {
  const off = taskBoardDayOffset(iso, today);
  if (off === 0) return t('data.taskBoard.today');
  if (off === 1) return t('data.taskBoard.tomorrow');
  if (off === -1) return t('data.taskBoard.yesterday');
  const date = new Date(parseDay(iso));
  if (Math.abs(off) < 7) return new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(date);
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
}

export interface TaskBoardDue {
  /** What the card shows: "2d late", "Today", "Tue". */
  text: string;
  /** What a screen reader hears instead. */
  label: string;
  tone: 'late' | 'soon' | 'normal';
}

/** The due part of the card's meta line. */
export function taskBoardDue(due: string, today: string, t: OrvainTranslate, locale?: string): TaskBoardDue {
  const off = taskBoardDayOffset(due, today);
  if (off < 0) {
    const n = -off;
    return {
      text: t('data.taskBoard.late', { count: n }),
      label: t(n === 1 ? 'data.taskBoard.overdueOne' : 'data.taskBoard.overdueMany', { count: n }),
      tone: 'late',
    };
  }
  const day = taskBoardDayLabel(due, today, t, locale);
  return { text: day, label: t('data.taskBoard.dueOn', { date: day }), tone: off === 0 ? 'soon' : 'normal' };
}

/** "Done Wed" / "Done yesterday" on a card in a done column. */
export function taskBoardDoneLabel(doneOn: string, today: string, t: OrvainTranslate, locale?: string): string {
  const off = taskBoardDayOffset(doneOn, today);
  if (off === 0) return t('data.taskBoard.doneToday');
  if (off === -1) return t('data.taskBoard.doneYesterday');
  return t('data.taskBoard.doneOn', { date: taskBoardDayLabel(doneOn, today, t, locale) });
}

/** "Ava", "Ava and Noah", "Ava, Noah and Tom". */
function taskBoardNames(names: string[], locale = 'en-US'): string {
  if (names.length < 2) return names[0] ?? '';
  const LF = (Intl as unknown as { ListFormat?: new (l: string, o: object) => { format(v: string[]): string } }).ListFormat;
  try {
    if (LF) return new LF(locale, { style: 'long', type: 'conjunction' }).format(names);
  } catch {
    /* fall through */
  }
  {
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  }
}

/** Due choices of the draft and the quick due menu: today, tomorrow, next Monday, next week. */
export function taskBoardDueChoices(today: string, t: OrvainTranslate, locale = 'en-US'): { value: string; label: string }[] {
  const dow = new Date(parseDay(today)).getUTCDay();
  const toMonday = ((8 - dow) % 7) || 7;
  const monday = taskBoardAddDays(today, toMonday);
  const out = [
    { value: today, label: t('data.taskBoard.today') },
    { value: taskBoardAddDays(today, 1), label: t('data.taskBoard.tomorrow') },
  ];
  if (toMonday > 1) out.push({ value: monday, label: taskBoardWeekdayLong(monday, locale) });
  out.push({ value: taskBoardAddDays(today, 7), label: t('data.taskBoard.nextWeek') });
  return out;
}
const taskBoardWeekdayLong = (iso: string, locale: string) => {
  const s = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(parseDay(iso)));
  return s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
};

/* ── the model ─────────────────────────────────────────────────────────── */

export interface TaskBoardState {
  order: Record<string, string[]>;
  tasks: Record<string, TaskBoardTask>;
  filters: TaskBoardFilters;
  /** Column shown on a phone (switcher looks). */
  active: string;
  /** Folded columns on a phone (ink). */
  collapsed: string[];
  draft: TaskBoardDraft | null;
  /** Keyboard-lifted card. */
  lifted: string | null;
  /** The card holding the board's single tab stop. */
  focus: string | null;
}

type DraftKey = `${string}|${'top' | 'end'}`;
const draftKey = (column: string, at: 'top' | 'end'): DraftKey => `${column}|${at}`;
const clone = (task: TaskBoardTask): TaskBoardTask => ({
  ...task,
  assignees: [...(task.assignees ?? [])],
  ...(task.subtasks ? { subtasks: { ...task.subtasks } } : {}),
});

export class TaskBoardModel {
  state: TaskBoardState;
  /** Narrow board: the switcher shows one column, ink folds them. */
  compact = false;
  protected o: TaskBoardModelOptions;
  protected snap: Record<string, string[]> | null = null;
  protected stash = new Map<DraftKey, TaskBoardDraft>();
  private listeners = new Set<() => void>();
  protected nextNum: number;
  private version = 0;

  constructor(options: TaskBoardModelOptions) {
    this.o = options;
    const { order, tasks } = this.index(options.tasks);
    const filters = { ...emptyTaskBoardFilters(), ...options.filters };
    this.state = {
      order,
      tasks,
      filters,
      active: options.activeColumn ?? options.columns[1]?.id ?? options.columns[0]?.id ?? '',
      collapsed: options.collapsed ?? [],
      draft: null,
      lifted: null,
      focus: null,
    };
    this.nextNum = options.nextNumber ?? Math.max(0, ...options.tasks.map((x) => x.number ?? 0)) + 1;
    this.state.focus = this.firstFocus();
    this.trackCounts();
  }

  /* plumbing */
  private lengths: Record<string, number> = {};
  private changes: Record<string, number> = {};
  private trackCounts() {
    if (!this.state) return;
    this.o.columns.forEach((c) => {
      const n = this.state.order[c.id]?.length ?? 0;
      const was = this.lengths[c.id];
      if (was !== undefined && was !== n) this.changes[c.id] = (this.changes[c.id] ?? 0) + 1;
      this.lengths[c.id] = n;
    });
  }
  /** How many times a column's count has changed (a render key that replays its bump). */
  countChanges(columnId: string): number {
    return this.changes[columnId] ?? 0;
  }
  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  /** Bumps on every change; a cheap render key. */
  get rev(): number {
    return this.version;
  }
  protected emit() {
    this.trackCounts();
    this.version += 1;
    this.listeners.forEach((fn) => fn());
  }
  protected set(patch: Partial<TaskBoardState>) {
    this.state = { ...this.state, ...patch };
    this.emit();
  }
  /** New options from the component (callbacks, people, translator). */
  configure(options: Partial<TaskBoardModelOptions>) {
    this.o = { ...this.o, ...options };
  }
  /** New `tasks` from the consumer: keep local ordering where ids still match. */
  setTasks(list: TaskBoardTask[]) {
    const { order, tasks } = this.index(list);
    this.nextNum = Math.max(this.nextNum, ...list.map((x) => (x.number ?? 0) + 1));
    this.set({ order, tasks, lifted: null });
    this.snap = null;
  }
  setColumns(columns: TaskBoardColumn[]) {
    this.o = { ...this.o, columns };
    const { order, tasks } = this.index(Object.values(this.state.tasks));
    this.set({ order, tasks });
  }
  setFilters(filters: Partial<TaskBoardFilters>, silent = false) {
    this.set({ filters: { ...this.state.filters, ...filters } });
    if (!silent) this.o.onFilterChange?.(this.state.filters);
  }
  setCompact(compact: boolean) {
    if (compact === this.compact) return;
    this.compact = compact;
    this.emit();
  }
  private index(list: TaskBoardTask[]) {
    const order: Record<string, string[]> = {};
    const tasks: Record<string, TaskBoardTask> = {};
    this.o.columns.forEach((c) => {
      order[c.id] = [];
    });
    list.forEach((task) => {
      const col = order[task.column] ? task.column : this.o.columns[0]?.id;
      if (!col) return;
      tasks[task.id] = clone({ ...task, column: col });
      order[col]!.push(task.id);
    });
    return { order, tasks };
  }

  /* reading */
  get columns(): TaskBoardColumn[] {
    return this.o.columns;
  }
  get people(): TaskBoardPerson[] {
    return this.o.people ?? [];
  }
  get me(): string | undefined {
    return this.o.me;
  }
  get today(): string {
    return this.o.today ?? taskBoardToday();
  }
  get locale(): string {
    return this.o.locale ?? 'en-US';
  }
  get t(): OrvainTranslate {
    return this.o.t;
  }
  get tags(): string[] {
    if (this.o.tags) return this.o.tags;
    const seen: string[] = [];
    Object.values(this.state.tasks).forEach((x) => x.tag && !seen.includes(x.tag) && seen.push(x.tag));
    return seen;
  }
  status(columnId: string): TaskBoardStatus {
    const i = this.o.columns.findIndex((c) => c.id === columnId);
    return this.o.columns[i]?.status ?? STATUS_BY_INDEX[Math.min(i, 3)] ?? 'todo';
  }
  column(columnId: string): TaskBoardColumn | undefined {
    return this.o.columns.find((c) => c.id === columnId);
  }
  columnName(columnId: string): string {
    return this.column(columnId)?.name ?? columnId;
  }
  person(id: string): TaskBoardPerson | undefined {
    return this.people.find((p) => p.id === id);
  }
  personName(id: string): string {
    return this.person(id)?.name ?? id;
  }
  names(ids: string[]): string {
    return taskBoardNames(ids.map((id) => this.personName(id)), this.locale);
  }
  columnOf(id: string): string {
    return this.o.columns.find((c) => this.state.order[c.id]?.includes(id))?.id ?? this.o.columns[0]?.id ?? '';
  }
  isDone(id: string): boolean {
    return this.status(this.columnOf(id)) === 'done';
  }
  filtering(): boolean {
    const f = this.state.filters;
    return !!(f.priorities.length || f.assignees.length || f.tags.length || f.query || f.view !== 'all' || f.urgentOnly);
  }
  matches(task: TaskBoardTask): boolean {
    const f = this.state.filters;
    const who = task.assignees ?? [];
    if (f.priorities.length && !(task.priority && f.priorities.includes(task.priority))) return false;
    if (f.assignees.length && !who.some((w) => f.assignees.includes(w))) return false;
    if (f.tags.length && !(task.tag && f.tags.includes(task.tag))) return false;
    if (f.urgentOnly && task.priority !== 'urgent') return false;
    if (f.view === 'mine' && !(this.o.me && who.includes(this.o.me))) return false;
    if (f.view === 'urgent' && task.priority !== 'urgent' && task.priority !== 'high') return false;
    if (f.query) {
      const q = f.query.toLowerCase();
      const hay = `${task.title} #${task.number ?? ''} ${task.number ?? ''} ${task.tag ?? ''} ${task.kind ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }
  /** Ids shown in a column (the lifted card always stays). */
  visible(columnId: string): string[] {
    return (this.state.order[columnId] ?? []).filter((id) => id === this.state.lifted || this.matches(this.state.tasks[id]!));
  }
  /** Shown and total in a column. */
  count(columnId: string): { shown: number; total: number } {
    return { shown: this.visible(columnId).length, total: this.state.order[columnId]?.length ?? 0 };
  }
  shownTotal(): { shown: number; total: number } {
    const total = Object.keys(this.state.tasks).length;
    const shown = this.o.columns.reduce((a, c) => a + this.visible(c.id).length, 0);
    return { shown, total };
  }
  overLimit(columnId: string): number {
    const c = this.column(columnId);
    const n = this.state.order[columnId]?.length ?? 0;
    return c?.limit && n > c.limit ? n - c.limit : 0;
  }
  /** "In progress, position 2 of 3". */
  position(id: string): string {
    const c = this.columnOf(id);
    const v = this.visible(c);
    return this.t('data.taskBoard.position', { column: this.columnName(c), position: v.indexOf(id) + 1, total: v.length });
  }
  protected limitNote(columnId: string): string {
    const c = this.column(columnId);
    return this.overLimit(columnId) && c?.limit ? ` ${this.t('data.taskBoard.overLimitNote', { column: c.name, limit: c.limit })}` : '';
  }
  private firstFocus(): string | null {
    const ids = this.o.columns.flatMap((c) => this.visible(c.id));
    if (this.state?.focus && ids.includes(this.state.focus)) return this.state.focus;
    return this.visible(this.state?.active ?? '')[0] ?? ids[0] ?? null;
  }
  /** Keeps the roving tab stop on a card that is still shown. */
  syncFocus() {
    const f = this.firstFocus();
    if (f !== this.state.focus) this.state = { ...this.state, focus: f };
  }
  say(message: string) {
    this.o.announce?.(message);
  }

  /* moving */
  /** Re-render without a change (focus has to follow). */
  touch() {
    this.emit();
  }
  setFocus(id: string | null) {
    if (id === this.state.focus) return;
    this.set({ focus: id });
  }
  setActive(columnId: string) {
    this.set({ active: columnId });
  }
  toggleCollapsed(columnId: string) {
    const c = this.state.collapsed;
    this.set({ collapsed: c.includes(columnId) ? c.filter((x) => x !== columnId) : [...c, columnId] });
  }
  /** Make sure a column is on screen on a phone. */
  reveal(columnId: string, mode: 'switcher' | 'folds' | 'none') {
    if (!this.compact) return;
    if (mode === 'switcher' && this.state.active !== columnId) this.state = { ...this.state, active: columnId };
    if (mode === 'folds' && this.state.collapsed.includes(columnId))
      this.state = { ...this.state, collapsed: this.state.collapsed.filter((x) => x !== columnId) };
  }
  /**
   * Move a task. `next` / `prev` are the visible neighbours that pin its spot
   * in the real order (filtered-out cards keep theirs). Returns the column it left.
   */
  move(id: string, to: string, { next = null, prev = null }: { next?: string | null | undefined; prev?: string | null | undefined } = {}, emit = true): string {
    const from = this.columnOf(id);
    const order = { ...this.state.order, [from]: this.state.order[from]!.filter((x) => x !== id) };
    const list = [...(order[to] ?? [])];
    let i = list.length;
    if (next && list.includes(next)) i = list.indexOf(next);
    else if (prev && list.includes(prev)) i = list.indexOf(prev) + 1;
    list.splice(i, 0, id);
    order[to] = list;
    const task = this.landTask({ ...this.state.tasks[id]!, column: to }, from, to);
    this.state = { ...this.state, order, tasks: { ...this.state.tasks, [id]: task }, focus: id };
    this.emit();
    if (emit) this.o.onMove?.({ task, from, to, index: i, order });
    return from;
  }
  /** A task that changed column: subclasses reset what belongs to the old one. */
  protected landTask(task: TaskBoardTask, _from: string, _to: string): TaskBoardTask {
    return task;
  }
  /** What is announced after a move (`via`: a drop, or the card's menu). */
  protected movedMessage(id: string, from: string, to: string, via: 'drop' | 'menu'): string {
    const title = this.state.tasks[id]!.title;
    if (via === 'menu') return `${this.t('data.taskBoard.movedTo', { title, position: this.position(id) })}${this.limitNote(to)}`;
    return from === to
      ? this.t('data.taskBoard.movedTo', { title, position: this.position(id) })
      : `${this.t('data.taskBoard.movedFrom', { title, from: this.columnName(from), position: this.position(id) })}${this.limitNote(to)}`;
  }
  /** Pointer drop (or a drop onto a column switch). */
  drop(id: string, to: string, neighbours: { next?: string | null | undefined; prev?: string | null | undefined }, mode: 'switcher' | 'folds' | 'none', viaSwitch: boolean) {
    if (viaSwitch) this.reveal(to, mode);
    const from = this.move(id, to, neighbours);
    this.say(this.movedMessage(id, from, to, 'drop'));
  }
  /** The ⋯ menu's Move to {column}. */
  moveToColumn(id: string, to: string, mode: 'switcher' | 'folds' | 'none') {
    this.reveal(to, mode);
    const from = this.move(id, to);
    this.say(this.movedMessage(id, from, to, 'menu'));
  }
  moveToEdge(id: string, edge: 'top' | 'bottom') {
    const c = this.columnOf(id);
    const v = this.visible(c);
    if (edge === 'top') this.move(id, c, { next: v[0] === id ? v[1] ?? null : v[0] ?? null });
    else this.move(id, c);
    this.say(this.t('data.taskBoard.movedTo', { title: this.state.tasks[id]!.title, position: this.position(id) }));
  }

  /* keyboard lift */
  get lifted(): string | null {
    return this.state.lifted;
  }
  lift(id: string) {
    this.snap = JSON.parse(JSON.stringify(this.state.order)) as Record<string, string[]>;
    this.set({ lifted: id, focus: id });
    this.say(this.t('data.taskBoard.pickedUp', { title: this.state.tasks[id]!.title, position: this.position(id) }));
  }
  dropLifted() {
    const id = this.state.lifted;
    if (!id) return;
    this.finishLift(id);
    this.say(`${this.t('data.taskBoard.dropped', { title: this.state.tasks[id]!.title, position: this.position(id) })}${this.limitNote(this.columnOf(id))}`);
  }
  protected finishLift(id: string) {
    const startCol = this.snap ? Object.keys(this.snap).find((c) => this.snap![c]!.includes(id)) : undefined;
    const startIdx = startCol ? this.snap![startCol]!.indexOf(id) : -1;
    this.snap = null;
    this.set({ lifted: null });
    const to = this.columnOf(id);
    const index = this.state.order[to]!.indexOf(id);
    if (startCol && (startCol !== to || startIdx !== index))
      this.o.onMove?.({ task: this.state.tasks[id]!, from: startCol, to, index, order: this.state.order });
  }
  cancelLift(mode: 'switcher' | 'folds' | 'none') {
    const id = this.state.lifted;
    if (!id || !this.snap) return;
    const order = this.snap;
    this.snap = null;
    const col = Object.keys(order).find((c) => order[c]!.includes(id)) ?? this.columnOf(id);
    this.state = { ...this.state, order, lifted: null, tasks: { ...this.state.tasks, [id]: { ...this.state.tasks[id]!, column: col } } };
    this.reveal(col, mode);
    this.emit();
    this.say(this.t('data.taskBoard.cancelled', { title: this.state.tasks[id]!.title, position: this.position(id) }));
  }
  /** Focus left the lifted card: drop it where it is. */
  releaseLift() {
    const id = this.state.lifted;
    if (!id) return;
    this.finishLift(id);
    this.say(this.t('data.taskBoard.dropped', { title: this.state.tasks[id]!.title, position: this.position(id) }));
  }
  /** Arrow keys while a card is lifted. */
  liftMove(key: string, mode: 'switcher' | 'folds' | 'none') {
    const id = this.state.lifted;
    if (!id) return;
    const c = this.columnOf(id);
    const v = this.visible(c);
    const i = v.indexOf(id);
    const cols = this.o.columns;
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      if (key === 'ArrowUp' && i > 0) this.move(id, c, { next: v[i - 1] }, false);
      else if (key === 'ArrowDown' && i < v.length - 1) this.move(id, c, { prev: v[i + 1] }, false);
      else {
        this.say(`${this.position(id)}. ${this.t(i === 0 ? 'data.taskBoard.atTop' : 'data.taskBoard.atBottom')}`);
        return;
      }
      this.say(`${this.position(id)}.`);
      return;
    }
    const ci = cols.findIndex((x) => x.id === c) + (key === 'ArrowRight' ? 1 : -1);
    if (ci < 0 || ci >= cols.length) {
      this.say(
        `${this.position(id)}. ${this.t(key === 'ArrowRight' ? 'data.taskBoard.noColumnAfter' : 'data.taskBoard.noColumnBefore', { column: this.columnName(c) })}`,
      );
      return;
    }
    const nc = cols[ci]!.id;
    const v2 = this.visible(nc);
    this.reveal(nc, mode);
    this.move(id, nc, { next: v2[Math.min(i, v2.length)] ?? null, prev: v2.length ? v2[v2.length - 1] : null }, false);
    this.say(`${this.position(id)}.${this.limitNote(nc)}`);
  }
  /** Arrow keys / Home / End between cards. Returns the card to focus. */
  navigate(id: string, key: string, mode: 'switcher' | 'folds' | 'none'): string | null {
    const c = this.columnOf(id);
    const v = this.visible(c);
    const i = v.indexOf(id);
    if (key === 'ArrowUp') return v[i - 1] ?? null;
    if (key === 'ArrowDown') return v[i + 1] ?? null;
    if (key === 'Home') return v[0] ?? null;
    if (key === 'End') return v[v.length - 1] ?? null;
    const cols = this.o.columns;
    const dir = key === 'ArrowRight' ? 1 : -1;
    for (let ci = cols.findIndex((x) => x.id === c) + dir; ci >= 0 && ci < cols.length; ci += dir) {
      const v2 = this.visible(cols[ci]!.id);
      if (v2.length) {
        this.reveal(cols[ci]!.id, mode);
        return v2[Math.min(i, v2.length - 1)] ?? null;
      }
    }
    return null;
  }

  /* quick actions */
  update(id: string, changes: Partial<TaskBoardTask>) {
    const task = { ...this.state.tasks[id]!, ...changes };
    this.set({ tasks: { ...this.state.tasks, [id]: task } });
    this.o.onUpdate?.({ task, changes });
  }
  toggleMe(id: string) {
    const me = this.o.me;
    if (!me) return;
    const t = this.state.tasks[id]!;
    const who = t.assignees ?? [];
    const on = who.includes(me);
    this.update(id, { assignees: on ? who.filter((w) => w !== me) : [me, ...who] });
    this.say(this.t(on ? 'data.taskBoard.unassignedYou' : 'data.taskBoard.assignedYou', { title: t.title }));
  }
  setDue(id: string, due: string | null) {
    const t = this.state.tasks[id]!;
    this.update(id, { due });
    this.say(
      due
        ? this.t('data.taskBoard.dueSet', { title: t.title, date: taskBoardDayLabel(due, this.today, this.t, this.locale) })
        : this.t('data.taskBoard.dueCleared', { title: t.title }),
    );
  }
  completeSubtask(id: string) {
    const t = this.state.tasks[id]!;
    if (!t.subtasks || t.subtasks.done >= t.subtasks.total) return;
    const subtasks = { done: t.subtasks.done + 1, total: t.subtasks.total };
    this.update(id, { subtasks });
    this.say(this.t('data.taskBoard.subtaskDone', { title: t.title, done: subtasks.done, total: subtasks.total }));
  }

  /* filters */
  toggleFilter(kind: 'priorities' | 'assignees' | 'tags', value: string) {
    const list = this.state.filters[kind] as string[];
    this.setFilters({ [kind]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] });
  }
  clearFilters(announce = true) {
    this.setFilters(emptyTaskBoardFilters());
    if (announce) this.say(this.t('data.taskBoard.filtersCleared', { count: Object.keys(this.state.tasks).length }));
  }
  announceShown(prefix?: string) {
    const { shown } = this.shownTotal();
    const msg = this.t(shown === 1 ? 'data.taskBoard.shownOne' : 'data.taskBoard.shownMany', { count: shown });
    this.say(prefix ? `${prefix}: ${msg}` : msg);
  }

  /* the draft card */
  get draft(): TaskBoardDraft | null {
    return this.state.draft;
  }
  protected blank(column: string, at: 'top' | 'end', from: TaskBoardDraft['from']): TaskBoardDraft {
    return { column, at, title: '', priority: null, assignees: [], due: null, tag: null, from };
  }
  protected stashDraft() {
    const d = this.state.draft;
    if (!d) return;
    const k = draftKey(d.column, d.at);
    if (d.title.trim() || d.priority || d.assignees.length || d.due || d.tag || d.amount?.trim()) this.stash.set(k, { ...d, assignees: [...d.assignees] });
    else this.stash.delete(k);
  }
  /** Returns false when that draft was already open. */
  openDraft(column: string, at: 'top' | 'end', from: TaskBoardDraft['from'], mode: 'switcher' | 'folds' | 'none'): boolean {
    const d = this.state.draft;
    if (d && d.column === column && d.at === at) return false;
    this.stashDraft();
    const k = draftKey(column, at);
    const kept = this.stash.get(k);
    this.stash.delete(k);
    this.reveal(column, mode);
    this.set({ draft: { ...(kept ?? this.blank(column, at, from)), column, at, from } });
    return true;
  }
  /** Esc keeps what was typed for next time; an emptied draft is forgotten. */
  closeDraft(keepText = true) {
    const d = this.state.draft;
    if (!d) return;
    if (keepText) this.stashDraft();
    else this.stash.delete(draftKey(d.column, d.at));
    this.set({ draft: null });
  }
  editDraft(changes: Partial<TaskBoardDraft>) {
    if (!this.state.draft) return;
    this.set({ draft: { ...this.state.draft, ...changes } });
  }
  toggleDraftAssignee(id: string) {
    const d = this.state.draft;
    if (!d) return;
    this.editDraft({ assignees: d.assignees.includes(id) ? d.assignees.filter((x) => x !== id) : [...d.assignees, id] });
  }
  protected idPrefix = 'task';
  protected draftToTask(d: TaskBoardDraft, id: string, num: number): TaskBoardTask {
    return {
      id,
      number: num,
      column: d.column,
      title: d.title.trim(),
      priority: d.priority,
      tag: d.tag,
      due: d.due,
      assignees: [...d.assignees],
      subtasks: { done: 0, total: 0 },
      comments: 0,
      links: 0,
    };
  }
  protected addedMessage(d: TaskBoardDraft, task: TaskBoardTask, count: number): string {
    return `${this.t('data.taskBoard.added', { column: this.columnName(d.column) })}${
      this.matches(task) ? '' : ` ${this.t('data.taskBoard.addedHidden')}`
    } ${this.t(count === 1 ? 'data.taskBoard.tasksOne' : 'data.taskBoard.tasksMany', { count })}.${this.limitNote(d.column)}`;
  }
  /** ↵ adds and closes; ⌘↵ (`keepOpen`) adds and opens a fresh draft. Returns the new id. */
  addFromDraft(keepOpen: boolean): string | null {
    const d = this.state.draft;
    if (!d) return null;
    const title = d.title.trim();
    if (!title) return null;
    const num = this.nextNum++;
    const id = `${this.idPrefix}-${num}-${Date.now().toString(36)}`;
    const task = this.draftToTask(d, id, num);
    const list = d.at === 'top' ? [id, ...this.state.order[d.column]!] : [...this.state.order[d.column]!, id];
    this.stash.delete(draftKey(d.column, d.at));
    this.state = {
      ...this.state,
      tasks: { ...this.state.tasks, [id]: task },
      order: { ...this.state.order, [d.column]: list },
      draft: keepOpen ? this.blank(d.column, d.at, d.from) : null,
      focus: keepOpen ? this.state.focus : id,
    };
    this.emit();
    this.o.onAdd?.({ task, column: d.column, at: d.at });
    this.say(this.addedMessage(d, task, list.length));
    return id;
  }
}
