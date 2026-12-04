/**
 * The models of the command menu blocks (WAI-ARIA APG combobox with a listbox). One base
 * holds what every palette shares: open, the query, the active row, what ran (a chip under
 * the frame with Undo), and a note in the palette's own footer. One small class per
 * direction adds its filters and keys. Plain TypeScript, no markup: the views draw the rows.
 */
import { enDataCommandMenus } from '../i18n/en/commandMenus';
import { ToastStore, type ToastFields } from '../dropdowns/menu';
import { reducedMotionNow, wrapIndex, type DDKey, type DDKeyResult } from '../dropdowns/store';
import {
  CM_APP_FILTERS,
  CM_APP_ITEMS,
  CM_APP_ORDER,
  CM_APP_TYPES,
  CM_LAUNCHER_APPS,
  CM_PEOPLE_INFO,
  CM_RANGES,
  CM_RECENT,
  CM_RECENT_TYPES,
  CM_ROW_ACTIONS,
  CM_SCOPED_APPS,
  CM_SCOPED_CONTENT,
  CM_SUGGESTED,
  CM_TOOLS,
  CM_TRIES,
  cmHit,
  cmParse,
  type CmAppType,
  type CmRange,
  type CmRecentType,
  type CmRow,
} from './data';
import { CM_APPS, type CmAppKey } from './marks';

/** Translates a message of the `data.commandMenus` group. */
export type CmT = (key: string, values?: Record<string, string | number>) => string;

const english: CmT = (key, values) => {
  const s = (enDataCommandMenus as Record<string, string>)[`data.commandMenus.${key}`] ?? key;
  return values ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? '')) : s;
};

/** The key bits the models read; the view adds where the caret is. */
export interface CmKey extends DDKey {
  /** The caret sits at the end of the field. */
  atEnd?: boolean;
  /** The field is empty. */
  empty?: boolean;
}

/** What a row did: the confirmation, what Undo says, and whether it stays inside the palette. */
export interface CmResult {
  msg: string;
  /** Undo says this; none means no Undo. */
  undone?: string;
  /** Undo's own work. */
  onUndo?: () => void;
  /** Stay open: the answer shows in the palette's footer. */
  keep?: boolean;
}

export interface CmNote {
  id: number;
  text: string;
  undo: boolean;
}

export interface CmState extends ToastFields {
  open: boolean;
  q: string;
  act: number;
  /** Counts up whenever the field should take focus. */
  focusTick: number;
  /** Counts up whenever focus should go back to the search button. */
  restore: number;
  note: CmNote | null;
}

/**
 * The palette model every direction extends. `rows()` is the flat, ordered list the arrow
 * keys walk; `perform` answers one row.
 */
export abstract class CmBase<S extends CmState = CmState> extends ToastStore<S> {
  t: CmT = english;
  /** Called with the row's key when a row ran. */
  onRun: ((key: string, sub?: string) => void) | undefined;
  private noteTimer: ReturnType<typeof setTimeout> | undefined;
  private noteSeq = 0;
  private noteUndo: (() => string | void) | undefined;
  protected timers = new Set<ReturnType<typeof setTimeout>>();

  constructor(init: Omit<S, keyof CmState> & Partial<CmState>) {
    super({
      open: false,
      q: '',
      act: 0,
      focusTick: 0,
      restore: 0,
      note: null,
      toast: null,
      announce: '',
      announceN: 0,
      ...init,
    } as unknown as S);
    this.toastMs = 5200;
  }

  abstract rows(): CmRow[];
  protected abstract perform(row: CmRow, sub?: string): CmResult | null;

  /** Runs after the palette closed (clear transient state). */
  protected onClosed(): void {}

  override dispose() {
    super.dispose();
    if (this.noteTimer) clearTimeout(this.noteTimer);
    this.timers.forEach((x) => clearTimeout(x));
    this.timers.clear();
  }

  protected later(fn: () => void, ms: number) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  protected patch(p: Partial<CmState> & Record<string, unknown>) {
    this.set(p as unknown as Partial<S>);
  }

  open() {
    if (this.state.open) return;
    this.patch({ open: true });
  }

  focusField() {
    this.patch({ open: true, focusTick: this.state.focusTick + 1 });
  }

  close(restore = true) {
    if (!this.state.open) return;
    this.patch({
      open: false,
      q: '',
      act: 0,
      note: null,
      restore: restore ? this.state.restore + 1 : this.state.restore,
    });
    this.onClosed();
  }

  setQuery(q: string) {
    this.patch({ q, act: 0 });
  }

  setActive(i: number) {
    if (i !== this.state.act) this.patch({ act: i });
  }

  /** The row at the active index. */
  current(): CmRow | undefined {
    return this.rows()[this.state.act];
  }

  run(i: number, sub?: string) {
    const row = this.rows()[i];
    if (!row) return;
    const res = this.perform(row, sub);
    if (!res) return;
    this.onRun?.(row.k, sub);
    if (res.keep) {
      this.showNote(res.msg, res.undone, res.onUndo);
      return;
    }
    this.close(true);
    this.undoneText = res.undone ?? this.t('undone');
    this.showToast({ message: res.msg, undo: res.undone != null }, res.onUndo);
  }

  /** A note in the palette's footer (6s), with an optional Undo. */
  showNote(text: string, undone?: string, onUndo?: () => void) {
    if (this.noteTimer) clearTimeout(this.noteTimer);
    this.noteSeq += 1;
    this.noteUndo = undone != null || onUndo ? () => (onUndo?.(), undone) : undefined;
    this.patch({ note: { id: this.noteSeq, text, undo: !!this.noteUndo } });
    this.say(this.noteUndo ? `${text}. ${this.t('undoAvailable')}` : text);
    this.noteTimer = setTimeout(() => this.clearNote(), 6000);
  }

  clearNote() {
    if (this.noteTimer) clearTimeout(this.noteTimer);
    this.noteTimer = undefined;
    if (this.state.note) this.patch({ note: null });
  }

  undoNote() {
    const fn = this.noteUndo;
    this.noteUndo = undefined;
    const said = fn?.();
    this.clearNote();
    this.say(said || this.t('undone'));
    this.patch({ focusTick: this.state.focusTick + 1 });
  }

  /** The keys every palette shares; directions handle theirs first. */
  key(e: CmKey): DDKeyResult {
    const { open, q, act } = this.state;
    const n = this.rows().length;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!open) {
          this.open();
          return 'prevent';
        }
        if (n) this.setActive(wrapIndex(act, e.key === 'ArrowDown' ? 1 : -1, n));
        return 'prevent';
      case 'Home':
      case 'End':
        if (n && !q) {
          this.setActive(e.key === 'Home' ? 0 : n - 1);
          return 'prevent';
        }
        return 'none';
      case 'Enter':
        if (n) this.run(act);
        return 'prevent';
      case 'Escape':
        this.close(true);
        return 'prevent';
      default:
        return 'none';
    }
  }

  protected openedRow(row: CmRow): CmResult {
    const back = this.t('backWhere');
    if (row.type === 'people') return { msg: this.t('openedProfile', { name: row.t }), undone: back };
    return { msg: this.t('openedItem', { name: row.t }), undone: back };
  }
}

const TYPE_LABEL: Record<CmAppType, string> = {
  people: 'People',
  files: 'Files',
  pages: 'Pages',
  messages: 'Messages',
};

const withG = (rows: readonly Omit<CmRow, 'g'>[], g: string): CmRow[] => rows.map((r) => ({ ...r, g }));

/* ── Apps · Refined ─────────────────────────────────────── */

export interface CmAppsState extends CmState {
  scope: 'all' | CmAppKey;
  type: CmAppType | null;
}

/** Search across apps: the app radio group and the type toggles narrow real results. */
export class CmAppsController extends CmBase<CmAppsState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, scope: 'all', type: null });
  }

  private pool(type: CmAppType | null) {
    const { scope, q } = this.state;
    return CM_APP_ITEMS.filter(
      (o) =>
        (scope === 'all' || o.appKey === scope) &&
        (!type || o.type === type) &&
        cmHit(q, o.t, o.m),
    );
  }

  rows(): CmRow[] {
    return [...this.pool(this.state.type)]
      .sort(
        (a, b) =>
          CM_APP_ORDER.indexOf(a.type as CmAppType) - CM_APP_ORDER.indexOf(b.type as CmAppType),
      )
      .map((o) => ({ ...o, g: TYPE_LABEL[o.type as CmAppType] }));
  }

  count(type: CmAppType): number {
    return this.pool(type).filter((o) => o.type === type).length;
  }

  setScope(scope: 'all' | CmAppKey) {
    this.patch({ scope, act: 0 });
    this.say(scope === 'all' ? this.t('allApps') : CM_APPS[scope].name);
  }

  scopes(): readonly ('all' | CmAppKey)[] {
    return ['all', ...CM_APP_FILTERS];
  }

  toggleType(type: CmAppType) {
    this.patch({ type: this.state.type === type ? null : type, act: 0 });
  }

  types() {
    return CM_APP_TYPES;
  }

  protected perform(row: CmRow): CmResult {
    if (row.type === 'people') return this.openedRow(row);
    return {
      msg: this.t('openedIn', { name: row.t, app: CM_APPS[row.appKey as CmAppKey].name }),
      undone: this.t('backWhere'),
    };
  }
}

/* ── Apps · Scoped ──────────────────────────────────────── */

export interface CmScopedState extends CmState {
  scope: CmAppKey | null;
  /** The direction the rows slide: 1 into an app, -1 back. */
  dir: 1 | -1 | 0;
}

/** Tab into an app to search inside it; Backspace, the token or Escape leave it. */
export class CmScopedController extends CmBase<CmScopedState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, scope: null, dir: 0 });
  }

  rows(): CmRow[] {
    const { scope, q } = this.state;
    if (scope) {
      const P = CM_SCOPED_CONTENT[scope];
      if (!P) return [];
      return P.rows.filter((r) => cmHit(q, r.t, r.m)).map((r) => ({ ...r, g: P.g, appKey: scope }));
    }
    const apps: CmRow[] = CM_SCOPED_APPS.filter((a) => cmHit(q, CM_APPS[a.k].name, a.m)).map((a) => ({
      k: a.k,
      g: 'Apps',
      t: CM_APPS[a.k].name,
      m: a.m,
      tile: a.k,
      isApp: true,
      appKey: a.k,
    }));
    if (!q.trim()) return apps;
    const inner = (Object.entries(CM_SCOPED_CONTENT) as [CmAppKey, { g: string; rows: Omit<CmRow, 'g'>[] }][]).flatMap(
      ([k, P]) =>
        P.rows
          .filter((r) => cmHit(q, r.t))
          .map((r) => ({ ...r, g: `In ${CM_APPS[k].name}`, appKey: k }) as CmRow),
    );
    return [...apps, ...inner];
  }

  scopeTo(k: CmAppKey) {
    this.patch({ scope: k, q: '', act: 0, dir: 1 });
    this.say(this.t('searchingIn', { name: CM_APPS[k].name }));
  }

  unscope(): boolean {
    const k = this.state.scope;
    if (!k) return false;
    const act = Math.max(
      0,
      CM_SCOPED_APPS.findIndex((a) => a.k === k),
    );
    this.patch({ scope: null, q: '', act, dir: -1 });
    this.say(this.t('searchingEvery'));
    return true;
  }

  protected override onClosed() {
    this.patch({ scope: null, dir: 0 });
  }

  override key(e: CmKey): DDKeyResult {
    const o = this.current();
    const { scope } = this.state;
    if (
      ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && e.atEnd)) &&
      o?.isApp &&
      !scope
    ) {
      this.scopeTo(o.appKey as CmAppKey);
      return 'prevent';
    }
    if (e.key === 'Backspace' && e.empty && scope) {
      this.unscope();
      return 'prevent';
    }
    if (e.key === 'Escape' && scope) {
      this.unscope();
      return 'stop';
    }
    return super.key(e);
  }

  protected perform(row: CmRow): CmResult {
    const back = this.t('backWhere');
    if (row.isApp) return { msg: this.t('openedApp', { name: row.t }), undone: back };
    return {
      msg: this.t('openedIn', { name: row.t, app: CM_APPS[row.appKey as CmAppKey].name }),
      undone: back,
    };
  }
}

/* ── Apps · Launcher ────────────────────────────────────── */

export interface CmLauncherState extends CmState {
  on: Record<string, boolean>;
  busy: string | null;
  just: string | null;
  /** Tiles across; the view sets 4, 3 on a narrow card. */
  cols: number;
}

/** A grid of app tiles: connected apps open, the others connect in place. */
export class CmLauncherController extends CmBase<CmLauncherState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, on: {}, busy: null, just: null, cols: 4 });
  }

  rows(): CmRow[] {
    const { on, q } = this.state;
    const all = CM_LAUNCHER_APPS.map((a) => ({ ...a, on: on[a.k] ?? a.on })).filter((a) =>
      cmHit(q, CM_APPS[a.k].name),
    );
    const mk = (a: { k: CmAppKey; on: boolean }, g: string): CmRow => ({
      k: a.k,
      g,
      t: CM_APPS[a.k].name,
      tile: a.k,
      on: a.on,
    });
    return [
      ...all.filter((a) => a.on).map((a) => mk(a, 'Connected')),
      ...all.filter((a) => !a.on).map((a) => mk(a, 'Add an app')),
    ];
  }

  setCols(cols: number) {
    if (cols !== this.state.cols) this.patch({ cols });
  }

  /** Lines of the grid as index ranges: each group starts a new line. */
  private lines(): number[][] {
    const rows = this.rows();
    const out: number[][] = [];
    let g = '';
    let cur: number[] = [];
    rows.forEach((r, i) => {
      if (r.g !== g || cur.length >= this.state.cols) {
        if (cur.length) out.push(cur);
        cur = [];
        g = r.g;
      }
      cur.push(i);
    });
    if (cur.length) out.push(cur);
    return out;
  }

  private moveLine(dir: 1 | -1) {
    const lines = this.lines();
    const li = lines.findIndex((l) => l.includes(this.state.act));
    const col = li < 0 ? 0 : lines[li]!.indexOf(this.state.act);
    const to = lines[li + dir];
    if (!to) return;
    this.setActive(to[Math.min(col, to.length - 1)]!);
  }

  override key(e: CmKey): DDKeyResult {
    const n = this.rows().length;
    if (n && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.empty) {
      this.setActive(Math.max(0, Math.min(n - 1, this.state.act + (e.key === 'ArrowRight' ? 1 : -1))));
      return 'prevent';
    }
    if (n && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      this.moveLine(e.key === 'ArrowDown' ? 1 : -1);
      return 'prevent';
    }
    return super.key(e);
  }

  protected override onClosed() {
    this.patch({ busy: null, just: null });
  }

  protected perform(row: CmRow): CmResult | null {
    const { busy } = this.state;
    if (row.on) return { msg: this.t('openedApp', { name: row.t }), undone: this.t('backWhere') };
    if (busy) return null;
    this.patch({ busy: row.k });
    this.say(this.t('connecting', { name: row.t }));
    this.later(
      () => {
        if (!this.state.open) {
          this.patch({ busy: null });
          return;
        }
        this.patch({ busy: null, just: row.k, on: { ...this.state.on, [row.k]: true } });
        const at = this.rows().findIndex((r) => r.k === row.k);
        if (at >= 0) this.patch({ act: at });
        this.showNote(this.t('connected', { name: row.t }), this.t('disconnected', { name: row.t }), () =>
          this.patch({ on: { ...this.state.on, [row.k]: false }, just: null }),
        );
        this.later(() => {
          if (this.state.just === row.k) this.patch({ just: null });
        }, 1600);
      },
      reducedMotionNow() ? 50 : 1150,
    );
    return null;
  }
}

/* ── Recent activity ────────────────────────────────────── */

function runRecent(c: CmBase, row: CmRow): CmResult {
  const back = c.t('backWhere');
  if (row.k === 't1') return { msg: c.t('reminderSet'), undone: c.t('reminderRemoved') };
  if (row.k === 't2') return { msg: c.t('translated'), undone: c.t('translationUndone') };
  if (row.type === 'people') return { msg: c.t('openedProfile', { name: row.t }), undone: back };
  if (row.type === 'messages') return { msg: c.t('chatWith', { name: row.t }), undone: back };
  return { msg: c.t('openedItem', { name: row.t }), undone: back };
}

export interface CmRecentState extends CmState {
  type: CmRecentType;
  gone: Record<string, boolean>;
  /** The row sliding out before it is removed. */
  leaving: string | null;
}

/** Every row says when; the chips count and narrow the list; Delete clears an item from recent. */
export class CmRecentController extends CmBase<CmRecentState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, type: 'all', gone: {}, leaving: null });
  }

  private pool() {
    const { gone, q } = this.state;
    return CM_RECENT.filter((o) => !gone[o.k] && cmHit(q, o.t, o.m));
  }

  rows(): CmRow[] {
    const { type, q } = this.state;
    const rec = withG(
      this.pool().filter((o) => type === 'all' || o.type === type),
      'Recent',
    );
    const tools = type === 'all' ? withG(CM_TOOLS.filter((o) => cmHit(q, o.t, o.m)), 'Tools') : [];
    return [...rec, ...tools];
  }

  count(type: CmRecentType): number {
    const p = this.pool();
    return type === 'all' ? p.length : p.filter((o) => o.type === type).length;
  }

  types() {
    return CM_RECENT_TYPES;
  }

  setType(type: CmRecentType) {
    this.patch({ type, act: 0 });
  }

  remove(k: string) {
    const o = CM_RECENT.find((x) => x.k === k);
    if (!o || this.state.leaving) return;
    const done = () => {
      this.patch({ gone: { ...this.state.gone, [k]: true }, leaving: null, focusTick: this.state.focusTick + 1 });
      this.showNote(this.t('removed', { name: o.t }), this.t('restored', { name: o.t }), () => {
        const gone = { ...this.state.gone };
        delete gone[k];
        this.patch({ gone });
      });
    };
    if (reducedMotionNow()) done();
    else {
      this.patch({ leaving: k });
      this.later(done, 200);
    }
  }

  override key(e: CmKey): DDKeyResult {
    if (e.key === 'Delete' && e.atEnd) {
      const o = this.current();
      if (o && o.ago != null) {
        this.remove(o.k);
        return 'prevent';
      }
    }
    return super.key(e);
  }

  protected perform(row: CmRow): CmResult {
    return runRecent(this, row);
  }
}

export interface CmTimelineState extends CmState {
  range: CmRange;
}

/** Pick up where you left off, then everything else on a rail by day. */
export class CmTimelineController extends CmBase<CmTimelineState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, range: 'week' });
  }

  rows(): CmRow[] {
    const { range, q } = this.state;
    const max = CM_RANGES.find((r) => r.k === range)!.max;
    const pool = CM_RECENT.filter((o) => (o.ago ?? 0) <= max && cmHit(q, o.t, o.m));
    return pool.map((o, i) => {
      if (i === 0 && !q.trim() && o.type === 'pages') return { ...o, hero: true, g: 'Pick up where you left off' };
      const ago = o.ago ?? 0;
      return { ...o, g: ago < 840 ? 'Today' : ago < 2880 ? 'Yesterday' : 'Earlier this week' };
    });
  }

  count(range: CmRange): number {
    const { q } = this.state;
    const max = CM_RANGES.find((r) => r.k === range)!.max;
    return CM_RECENT.filter((o) => (o.ago ?? 0) <= max && cmHit(q, o.t, o.m)).length;
  }

  ranges() {
    return CM_RANGES;
  }

  setRange(range: CmRange) {
    this.patch({ range, act: 0 });
  }

  protected perform(row: CmRow): CmResult {
    if (row.hero) return { msg: this.t('backIn', { name: row.t }), undone: this.t('backWhere') };
    return runRecent(this, row);
  }
}

/** The highlighted item opens beside the list; the pane's buttons are real. */
export class CmPreviewController extends CmBase {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open });
  }

  rows(): CmRow[] {
    return CM_RECENT.filter((o) => cmHit(this.state.q, o.t, o.m)).map((o) => ({
      ...o,
      g: (o.ago ?? 0) < 840 ? 'Today' : 'Earlier',
    }));
  }

  /** Who a person row is (role, local time). */
  info(row: CmRow) {
    return CM_PEOPLE_INFO[row.face ?? ''] ?? { role: '', time: '' };
  }

  protected perform(row: CmRow, sub?: string): CmResult {
    const back = this.t('backWhere');
    if (sub === 'link') return { keep: true, msg: this.t('linkCopied', { name: row.t }) };
    if (sub === 'message') return { msg: this.t('chatWith', { name: row.t }), undone: back };
    if (sub === 'call') return { msg: this.t('calling', { name: row.t }), undone: this.t('callCancelled') };
    if (sub === 'join') return { msg: this.t('joined'), undone: this.t('leftCall') };
    return runRecent(this, row);
  }
}

/* ── Suggested ──────────────────────────────────────────── */

function runSuggested(c: CmBase, row: CmRow, sub?: string): CmResult {
  const first = row.t.split(' ')[0]!;
  const n = row.t;
  const email = (row.m ?? '').split(' · ')[0]!;
  const undone = c.t('undone');
  const table: Record<string, Record<string, string>> = {
    doc: {
      open: c.t('openedItem', { name: n }),
      link: c.t('linkCopied', { name: n }),
      share: c.t('sharedWith', { name: n }),
      fav: c.t('favourited', { name: n }),
    },
    cal: { open: c.t('openedCal'), event: c.t('newEvent'), share: c.t('calShared') },
    new: { blank: c.t('createdBlank'), template: c.t('createdTemplate'), import: c.t('chooseFile') },
    person: {
      message: c.t('chatWith', { name: first }),
      call: c.t('calling', { name: first }),
      email: c.t('copiedEmail', { email }),
      profile: c.t('openedProfile', { name: n }),
    },
    road: { open: c.t('openedRoadmap'), follow: c.t('followingRoadmap') },
    invite: { link: c.t('inviteLink'), email: c.t('inviteSent') },
  };
  const group = table[row.kind ?? 'doc']!;
  const key = sub && group[sub] ? sub : Object.keys(group)[0]!;
  return { msg: group[key]!, undone };
}

/** Three groups that run, each thing drawn as what it is. */
export class CmSuggestedController extends CmBase {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open });
  }

  rows(): CmRow[] {
    return CM_SUGGESTED.filter((o) => cmHit(this.state.q, o.t, o.m));
  }

  protected perform(row: CmRow, sub?: string): CmResult {
    return runSuggested(this, row, sub);
  }
}

export interface CmAskState extends CmState {
  /** A "try typing" chip is typing itself in. */
  typing: boolean;
}

/** Type what you want; the sentence becomes the command, its parts tokens. */
export class CmAskController extends CmBase<CmAskState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, typing: false });
  }

  rows(): CmRow[] {
    const q = this.state.q.trim();
    const parsed = q ? cmParse(q) : null;
    const items = CM_SUGGESTED.filter((o) => cmHit(q, o.t, o.m));
    if (parsed)
      return [
        {
          k: parsed.k,
          g: 'Do it',
          t: parsed.t,
          hit: true,
          sq: parsed.sq,
          tone: parsed.tone,
          say: parsed.say,
          done: parsed.done,
          undone: parsed.undone,
        },
        ...items,
      ];
    if (q && items.length) {
      const [f, ...rest] = items;
      return [{ ...f!, g: 'Top hit', top: true }, ...rest];
    }
    if (q)
      return [
        {
          k: 'x-search',
          g: 'Search',
          t: `Search for ${q}`,
          hit: true,
          sq: 'search',
          tone: 'quiet',
          say: [{ b: 'Search the workspace for' }, { tok: q }],
          done: this.t('searching', { q }),
        },
      ];
    return items;
  }

  tries() {
    return this.state.q.trim() ? [] : CM_TRIES;
  }

  /** Types a try into the field character by character, so the sentence is seen turning into tokens. */
  tryType(text: string) {
    this.patch({ q: '', act: 0, typing: true, focusTick: this.state.focusTick + 1 });
    if (reducedMotionNow()) {
      this.patch({ q: text, typing: false, focusTick: this.state.focusTick + 1 });
      return;
    }
    let i = 0;
    const step = () => {
      i += 1;
      this.patch({ q: text.slice(0, i), act: 0, focusTick: this.state.focusTick + 1 });
      if (i < text.length) this.later(step, 28);
      else this.patch({ typing: false });
    };
    step();
  }

  protected perform(row: CmRow): CmResult {
    if (row.hit) return { msg: row.done ?? row.t, ...(row.undone ? { undone: row.undone } : {}) };
    return runSuggested(this, row);
  }
}

export interface CmActionsState extends CmState {
  /** The row whose actions are unfolded. */
  unfolded: string | null;
  /** The action in focus inside it; -1 is the row. */
  sub: number;
}

/** → unfolds the highlighted row into its own actions, in place. */
export class CmActionsController extends CmBase<CmActionsState> {
  constructor(init: { open?: boolean } = {}) {
    super({ open: !!init.open, unfolded: null, sub: -1 });
  }

  rows(): CmRow[] {
    return CM_SUGGESTED.filter((o) => cmHit(this.state.q, o.t, o.m));
  }

  actions(row: CmRow) {
    return CM_ROW_ACTIONS[row.kind ?? 'doc'];
  }

  /** The id suffix of the descendant that has the (virtual) focus. */
  activeSuffix(): string {
    const o = this.current();
    if (!o) return '';
    return this.state.sub >= 0 ? `${o.k}-a${this.state.sub}` : o.k;
  }

  unfold(k: string | null) {
    this.patch({ unfolded: k });
  }

  toggle(k: string) {
    this.patch({ unfolded: this.state.unfolded === k ? null : k, sub: -1 });
  }

  override setQuery(q: string) {
    this.patch({ q, act: 0, unfolded: null, sub: -1 });
  }

  override setActive(i: number) {
    if (i === this.state.act) return;
    const o = this.rows()[i];
    this.patch({ act: i, sub: -1, unfolded: this.state.unfolded && o?.k === this.state.unfolded ? this.state.unfolded : null });
  }

  protected override onClosed() {
    this.patch({ unfolded: null, sub: -1 });
  }

  override key(e: CmKey): DDKeyResult {
    const { unfolded, sub } = this.state;
    const o = this.current();
    if (o) {
      const acts = this.actions(o);
      if (e.key === 'ArrowRight' && e.atEnd) {
        if (unfolded !== o.k) this.patch({ unfolded: o.k, sub: 0 });
        else this.patch({ sub: Math.min(acts.length - 1, sub + 1) });
        this.say(acts[this.state.sub]!.label);
        return 'prevent';
      }
      if (e.key === 'ArrowLeft' && unfolded === o.k && e.atEnd) {
        if (sub > 0) this.patch({ sub: sub - 1 });
        else if (sub === 0) this.patch({ sub: -1 });
        else this.patch({ unfolded: null });
        if (this.state.sub >= 0) this.say(acts[this.state.sub]!.label);
        return 'prevent';
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        this.patch({ unfolded: null, sub: -1 });
      }
      if (e.key === 'Enter' && sub >= 0) {
        this.run(this.state.act, acts[sub]!.k);
        return 'prevent';
      }
      if (e.key === 'Escape' && unfolded) {
        this.patch({ unfolded: null, sub: -1 });
        return 'stop';
      }
    }
    return super.key(e);
  }

  protected perform(row: CmRow, sub?: string): CmResult {
    return runSuggested(this, row, sub);
  }
}
