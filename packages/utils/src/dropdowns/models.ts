import type { DDModel } from './data';
import {
  clampIndex,
  createRowTypeahead,
  DDStore,
  isTypeChar,
  reducedMotionNow,
  wrapIndex,
  type DDKey,
  type DDKeyResult,
} from './store';

interface Announcing {
  announce: string;
  announceN: number;
}

/** What a listbox key asks for. */
export type ListboxAction = { move: number } | { toggle: number } | { close: true } | null;

/** The keyboard model of a listbox of rows (WAI-ARIA APG): arrows and Home/End stop at the ends, Space or Enter toggle, Escape closes, letters type ahead. */
function dropdownListboxKey(
  e: DDKey,
  names: readonly string[],
  active: number,
  ahead: ReturnType<typeof createRowTypeahead>,
): { action: ListboxAction; result: DDKeyResult } {
  const n = names.length;
  switch (e.key) {
    case 'ArrowDown':
      return { action: { move: clampIndex(active, 1, n) }, result: 'prevent' };
    case 'ArrowUp':
      return { action: { move: clampIndex(active, -1, n) }, result: 'prevent' };
    case 'Home':
      return { action: { move: 0 }, result: 'prevent' };
    case 'End':
      return { action: { move: n - 1 }, result: 'prevent' };
    case ' ':
    case 'Enter':
      return { action: active >= 0 ? { toggle: active } : null, result: 'prevent' };
    case 'Escape':
      return { action: { close: true }, result: 'stop' };
    default:
      if (isTypeChar(e) && !e.altKey) {
        const i = ahead(e.key, names, active);
        return { action: i >= 0 ? { move: i } : null, result: 'prevent' };
      }
      return { action: null, result: 'none' };
  }
}

/* ───────────────────────── Model picker (refined) ───────────────────────── */

export interface ModelPickerState extends Announcing {
  open: boolean;
  /** Keys of the models that are on. Auto is alone, or one or more others. */
  sel: string[];
  /** The option that holds focus. */
  active: number;
  focusTick: number;
  restore: number;
  /** The mark that just joined the chip (it pops in). */
  added: string | null;
  /** Credits a message costs now, and before the last change (it rolls). */
  cost: number;
  prevCost: number | null;
}

export interface ModelPickerOptions {
  models: () => readonly DDModel[];
  /** Words for the live region: "{name} on. {names}." */
  on: (name: string, names: string) => string;
  off: (name: string, names: string) => string;
  names: (ms: readonly DDModel[]) => string;
}

const modelCost = (ms: readonly DDModel[]): number =>
  ms.reduce((a, m) => a + (Array.isArray(m.credits) ? m.credits[0] : m.credits), 0);

/**
 * The model of the refined Model picker (WAI-ARIA APG multi-select listbox).
 * Auto is the other choice, not one of the ticks: ticking a model clears Auto,
 * and clearing the last model falls back to Auto.
 */
export class ModelPickerController extends DDStore<ModelPickerState> {
  options: ModelPickerOptions;
  private ahead = createRowTypeahead();

  constructor(options: ModelPickerOptions, init: { sel?: string[]; open?: boolean } = {}) {
    const sel = init.sel ?? ['auto'];
    const ms = options.models().filter((m) => sel.includes(m.key));
    super({
      open: !!init.open,
      sel,
      active: 0,
      focusTick: 0,
      restore: 0,
      added: null,
      cost: modelCost(ms),
      prevCost: null,
      announce: '',
      announceN: 0,
    });
    this.options = options;
  }

  selected(): DDModel[] {
    return this.options.models().filter((m) => this.state.sel.includes(m.key));
  }

  open(focus: boolean) {
    if (this.state.open) return;
    const ms = this.options.models();
    const first = Math.max(
      0,
      ms.findIndex((m) => this.state.sel.includes(m.key)),
    );
    this.set({
      open: true,
      active: first,
      prevCost: null,
      focusTick: focus ? this.state.focusTick + 1 : this.state.focusTick,
    });
  }

  close(restore = false) {
    if (!this.state.open) return;
    this.set({ open: false, restore: restore ? this.state.restore + 1 : this.state.restore });
  }

  focusOption(i: number) {
    this.set({ active: i, focusTick: this.state.focusTick + 1 });
  }

  hover(i: number) {
    if (i !== this.state.active) this.set({ active: i });
  }

  toggle(k: string) {
    const was = this.state.sel;
    let sel: string[];
    if (k === 'auto') sel = ['auto'];
    else if (was.includes(k)) {
      sel = was.filter((x) => x !== k);
      if (!sel.length) sel = ['auto'];
    } else sel = [...was.filter((x) => x !== 'auto'), k];
    const ms = this.options.models().filter((m) => sel.includes(m.key));
    const m = this.options.models().find((x) => x.key === k)!;
    const names = this.options.names(ms);
    const on = sel.includes(k);
    this.set({
      sel,
      added: on && !was.includes(k) ? k : null,
      prevCost: this.state.cost,
      cost: modelCost(ms),
      announce: on ? this.options.on(m.name, names) : this.options.off(m.name, names),
      announceN: this.state.announceN + 1,
    });
  }

  key(e: DDKey): DDKeyResult {
    const ms = this.options.models();
    const { action, result } = dropdownListboxKey(
      e,
      ms.map((m) => m.name),
      this.state.active,
      this.ahead,
    );
    if (!action) return result;
    if ('move' in action) this.focusOption(action.move);
    else if ('toggle' in action) this.toggle(ms[action.toggle]!.key);
    else this.close(true);
    return result;
  }
}

/* ───────────────────────── Model picker, compare ───────────────────────── */

export interface CompareState extends Announcing {
  open: boolean;
  /** 0 = One model, 1 = Compare. */
  mode: 0 | 1;
  one: string;
  cmp: string[];
  active: number;
  focusTick: number;
  /** Counts up whenever the mode switch should take focus. */
  segTick: number;
  restore: number;
  /** Counts up whenever a fourth tick is refused (the counter and the box shake). */
  shake: number;
  shakeKey: string | null;
  /** The count before the last change (it rolls). */
  prevN: number | null;
}

export interface CompareOptions {
  models: () => readonly DDModel[];
  limit?: number;
  words: {
    one: string;
    compare: string;
    selected: (name: string) => string;
    changed: (name: string, added: boolean, n: number, limit: number) => string;
    full: (limit: number) => string;
    comparing: (names: string) => string;
  };
  names: (ms: readonly DDModel[]) => string;
}

/** The model of the compare picker: One model behaves like a select, Compare holds up to three. */
export class CompareController extends DDStore<CompareState> {
  options: CompareOptions;
  private ahead = createRowTypeahead();
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    options: CompareOptions,
    init: { mode?: 0 | 1; one?: string; cmp?: string[]; open?: boolean } = {},
  ) {
    super({
      open: !!init.open,
      mode: init.mode ?? 1,
      one: init.one ?? 'auto',
      cmp: init.cmp ?? ['opus', 'gpt'],
      active: 0,
      focusTick: 0,
      segTick: 0,
      restore: 0,
      shake: 0,
      shakeKey: null,
      prevN: null,
      announce: '',
      announceN: 0,
    });
    this.options = options;
  }

  dispose() {
    if (this.timer) clearTimeout(this.timer);
  }

  get limit() {
    return this.options.limit ?? 3;
  }

  /** Models the list shows: Auto folds away in Compare. */
  visible(): DDModel[] {
    return this.options.models().filter((m) => !(this.state.mode === 1 && m.key === 'auto'));
  }

  compared(): DDModel[] {
    const all = this.options.models();
    return this.state.cmp.map((k) => all.find((m) => m.key === k)!).filter(Boolean);
  }

  isOn(k: string) {
    return this.state.mode === 1 ? this.state.cmp.includes(k) : this.state.one === k;
  }

  private say(message: string) {
    this.set({ announce: message, announceN: this.state.announceN + 1 });
  }

  open(focus: boolean) {
    if (this.state.open) return;
    this.set({
      open: true,
      prevN: null,
      active: this.firstOn(),
      segTick: focus ? this.state.segTick + 1 : this.state.segTick,
    });
  }

  private firstOn() {
    const v = this.visible();
    return Math.max(
      0,
      v.findIndex((m) => this.isOn(m.key)),
    );
  }

  close(restore = false) {
    if (!this.state.open) return;
    if (this.timer) clearTimeout(this.timer);
    this.set({ open: false, restore: restore ? this.state.restore + 1 : this.state.restore });
  }

  setMode(mode: 0 | 1, focusSeg = false) {
    if (this.state.mode === mode) return;
    this.set({
      mode,
      prevN: null,
      segTick: focusSeg ? this.state.segTick + 1 : this.state.segTick,
    });
    this.set({ active: this.firstOn() });
    this.say(mode ? this.options.words.compare : this.options.words.one);
  }

  /** The mode switch is a radio group: the arrows flip it. */
  segKey(e: DDKey): DDKeyResult {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      this.setMode(this.state.mode ? 0 : 1, true);
      return 'prevent';
    }
    return 'none';
  }

  focusOption(i: number) {
    this.set({ active: i, focusTick: this.state.focusTick + 1 });
  }

  hover(i: number) {
    if (i !== this.state.active) this.set({ active: i });
  }

  pick(k: string) {
    const all = this.options.models();
    const m = all.find((x) => x.key === k)!;
    const { mode, cmp } = this.state;
    if (!mode) {
      this.set({ one: k });
      this.say(this.options.words.selected(m.name));
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => this.close(true), reducedMotionNow() ? 0 : 200);
      return;
    }
    if (cmp.includes(k)) {
      const next = cmp.filter((x) => x !== k);
      this.set({ cmp: next, prevN: cmp.length });
      this.say(this.options.words.changed(m.name, false, next.length, this.limit));
    } else if (cmp.length >= this.limit) {
      this.set({ shake: this.state.shake + 1, shakeKey: k });
      this.say(this.options.words.full(this.limit));
    } else {
      const next = [...cmp, k];
      this.set({ cmp: next, prevN: cmp.length });
      this.say(this.options.words.changed(m.name, true, next.length, this.limit));
    }
  }

  /** The Compare button: needs two or more. */
  confirm() {
    if (this.state.cmp.length < 2) return;
    this.say(this.options.words.comparing(this.options.names(this.compared())));
    this.close(true);
  }

  key(e: DDKey): DDKeyResult {
    const v = this.visible();
    const { action, result } = dropdownListboxKey(
      e,
      v.map((m) => m.name),
      this.state.active,
      this.ahead,
    );
    if (!action) return result;
    if ('move' in action) this.focusOption(action.move);
    else if ('toggle' in action) this.pick(v[action.toggle]!.key);
    else this.close(true);
    return result;
  }
}

/* ───────────────────────── Model picker, search ───────────────────────── */

export interface ModelSearchState extends Announcing {
  open: boolean;
  sel: string[];
  q: string;
  active: number;
  /** Showing every token, not just the first two. */
  exp: boolean;
  /** The last token is marked for removal (second Backspace removes it). */
  hot: boolean;
  /** The token that is leaving (it shrinks out before it is removed). */
  leaving: string | null;
  /** The token that just joined (it pops in). */
  added: string | null;
  restore: number;
  /** Counts up whenever the search input should take focus. */
  inputTick: number;
  prevCount: number | null;
}

export interface ModelSearchOptions {
  models: () => readonly DDModel[];
  words: {
    added: (name: string, n: number) => string;
    removed: (name: string, n: number) => string;
    marked: (name: string) => string;
    showAll: string;
    showTwo: string;
  };
}

export interface ModelSearchGroup {
  provider: string;
  rows: { model: DDModel; index: number }[];
}

/** The model of the search picker (WAI-ARIA APG combobox, multi-select): tokens in the field, rows grouped by provider. */
export class ModelSearchController extends DDStore<ModelSearchState> {
  options: ModelSearchOptions;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(options: ModelSearchOptions, init: { sel?: string[]; open?: boolean } = {}) {
    super({
      open: !!init.open,
      sel: init.sel ?? ['gpt', 'opus', 'gem', 'son'],
      q: '',
      active: 0,
      exp: false,
      hot: false,
      leaving: null,
      added: null,
      restore: 0,
      inputTick: 0,
      prevCount: null,
      announce: '',
      announceN: 0,
    });
    this.options = options;
  }

  dispose() {
    if (this.timer) clearTimeout(this.timer);
  }

  private say(message: string) {
    this.set({ announce: message, announceN: this.state.announceN + 1 });
  }

  selected(): DDModel[] {
    const all = this.options.models();
    return this.state.sel.map((k) => all.find((m) => m.key === k)!).filter(Boolean);
  }

  rows(): DDModel[] {
    const q = this.state.q.trim().toLowerCase();
    return this.options
      .models()
      .filter((m) => !q || `${m.name} ${m.provider}`.toLowerCase().includes(q));
  }

  groups(): ModelSearchGroup[] {
    const out: ModelSearchGroup[] = [];
    this.rows().forEach((model, index) => {
      let g = out[out.length - 1];
      if (!g || g.provider !== model.provider) {
        g = { provider: model.provider, rows: [] };
        out.push(g);
      }
      g.rows.push({ model, index });
    });
    return out;
  }

  open() {
    if (this.state.open) return;
    this.set({ open: true, prevCount: null });
  }

  close(restore = false) {
    if (!this.state.open) return;
    this.set({ open: false, restore: restore ? this.state.restore + 1 : this.state.restore });
  }

  focusInput() {
    this.set({ inputTick: this.state.inputTick + 1 });
  }

  setQuery(q: string) {
    this.set({ q, active: 0, hot: false, open: true });
  }

  setActive(i: number) {
    if (i !== this.state.active) this.set({ active: i });
  }

  toggleExpanded() {
    const exp = !this.state.exp;
    this.set({ exp });
    this.say(exp ? this.options.words.showAll : this.options.words.showTwo);
  }

  toggle(k: string) {
    if (this.state.sel.includes(k)) {
      this.remove(k);
      return;
    }
    const m = this.options.models().find((x) => x.key === k)!;
    const sel = k === 'auto' ? ['auto'] : [...this.state.sel.filter((x) => x !== 'auto'), k];
    this.set({
      sel,
      hot: false,
      added: k,
      prevCount: this.state.sel.length,
      inputTick: this.state.inputTick + 1,
    });
    this.say(this.options.words.added(m.name, sel.length));
  }

  remove(k: string, focusInput = false) {
    const m = this.options.models().find((x) => x.key === k);
    if (!m) return;
    const finish = () => {
      let sel = this.state.sel.filter((x) => x !== k);
      if (!sel.length) sel = ['auto'];
      this.set({
        sel,
        hot: false,
        leaving: null,
        prevCount: this.state.sel.length,
        inputTick: focusInput ? this.state.inputTick + 1 : this.state.inputTick,
      });
      this.say(this.options.words.removed(m.name, sel.length));
    };
    if (reducedMotionNow()) {
      finish();
      return;
    }
    this.set({ leaving: k });
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(finish, 160);
  }

  key(e: DDKey): DDKeyResult {
    const { open, active, q, hot, sel } = this.state;
    const rows = this.rows();
    const n = rows.length;
    if (e.key !== 'Backspace' && hot) this.set({ hot: false });
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!open) this.open();
        else if (n) this.setActive(wrapIndex(active, e.key === 'ArrowDown' ? 1 : -1, n));
        return 'prevent';
      case 'Enter':
        if (!open) this.open();
        else if (rows[active]) this.toggle(rows[active]!.key);
        return 'prevent';
      case 'Escape':
        if (open) this.close(true);
        else if (q) this.set({ q: '' });
        return 'prevent';
      case 'Backspace': {
        if (q) return 'none';
        const last = sel[sel.length - 1];
        if (!last || (sel.length === 1 && last === 'auto')) return 'prevent';
        if (hot) this.remove(last, true);
        else {
          this.set({
            hot: true,
            exp: this.state.exp || sel.length > 2,
            inputTick: this.state.inputTick + 1,
          });
          this.say(
            this.options.words.marked(this.options.models().find((m) => m.key === last)!.name),
          );
        }
        return 'prevent';
      }
      case 'Tab':
        this.close(false);
        return 'none';
      default:
        return 'none';
    }
  }
}
