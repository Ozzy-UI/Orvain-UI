import type { DDAction, DDActionGroup } from './data';
import { ToastStore, type ToastFields } from './menu';
import { wrapIndex, type DDKey, type DDKeyResult } from './store';

export interface FilterView {
  groups: DDActionGroup[];
  total: number;
  /** Nothing matches: the only row hands the words to Auto. */
  ask: boolean;
  /** Keys of the rows in order (`ask` for the Auto row). */
  keys: string[];
}

/** Filters both groups by title and description. */
function filterGroups(groups: readonly DDActionGroup[], query: string): FilterView {
  const q = query.trim().toLowerCase();
  const out = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (a) =>
          !q ||
          a.title.toLowerCase().includes(q) ||
          (a.description ?? '').toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.items.length);
  const total = out.reduce((n, g) => n + g.items.length, 0);
  return {
    groups: out,
    total,
    ask: total === 0,
    keys: total ? out.flatMap((g) => g.items.map((a) => a.key)) : ['ask'],
  };
}

export interface FilterMenuState extends ToastFields {
  open: boolean;
  query: string;
  active: number;
  kb: boolean;
  total: number;
  /** The count before the last query change (rolls from it); null on first paint. */
  prevTotal: number | null;
  restore: number;
}

export interface FilterMenuOptions {
  groups: () => readonly DDActionGroup[];
  /** The confirmation after the Auto row ran. */
  askDone: (query: string) => string;
  undone?: string;
  /** A row ran; `ask` is the Auto row and `query` the words typed. */
  onRun?: (key: string, query: string) => void;
}

/**
 * The model of the filterable action menu (WAI-ARIA APG combobox with a listbox):
 * the search field has focus, typing narrows both groups, the arrows move through
 * the results, Enter runs, Escape clears the text first and closes second.
 */
export class FilterMenuController extends ToastStore<FilterMenuState> {
  options: FilterMenuOptions;

  constructor(options: FilterMenuOptions, init: { open?: boolean } = {}) {
    const total = filterGroups(options.groups(), '').total;
    super({
      open: !!init.open,
      query: '',
      active: 0,
      kb: false,
      total,
      prevTotal: null,
      restore: 0,
      toast: null,
      announce: '',
      announceN: 0,
    });
    this.options = options;
  }

  view(): FilterView {
    return filterGroups(this.options.groups(), this.state.query);
  }

  open() {
    if (this.state.open) return;
    const total = this.view().total;
    this.set({ open: true, active: 0, kb: false, total, prevTotal: null });
  }

  close(restore = false) {
    if (!this.state.open) return;
    this.set({ open: false, restore: restore ? this.state.restore + 1 : this.state.restore });
  }

  toggle() {
    if (this.state.open) this.close(true);
    else this.open();
  }

  setQuery(query: string) {
    const prev = this.state.total;
    const v = filterGroups(this.options.groups(), query);
    this.set({ query, active: 0, kb: false, total: v.total, prevTotal: prev });
  }

  setActive(i: number, kb = false) {
    if (i === this.state.active && kb === this.state.kb) return;
    this.set({ active: i, kb });
  }

  /** The action with this key, or the Auto row's stand-in. */
  find(key: string): DDAction | null {
    for (const g of this.options.groups()) {
      const a = g.items.find((x) => x.key === key);
      if (a) return a;
    }
    return null;
  }

  run(key: string) {
    const q = this.state.query.trim();
    const a = key === 'ask' ? null : this.find(key);
    const done = a ? a.done : this.options.askDone(q);
    const undo = a ? !!a.undo : true;
    this.undoneText = this.options.undone ?? 'Undone';
    this.options.onRun?.(key, q);
    this.close(true);
    this.showToast({ message: done, undo });
  }

  key(e: DDKey): DDKeyResult {
    const v = this.view();
    const n = v.keys.length;
    switch (e.key) {
      case 'ArrowDown':
        this.setActive(wrapIndex(this.state.active, 1, n), true);
        return 'prevent';
      case 'ArrowUp':
        this.setActive(wrapIndex(this.state.active, -1, n), true);
        return 'prevent';
      case 'Enter': {
        const k = v.keys[this.state.active];
        if (k) this.run(k);
        return 'prevent';
      }
      case 'Escape':
        if (this.state.query) this.setQuery('');
        else this.close(true);
        return 'stop';
      case 'Tab':
        this.close(false);
        return 'none';
      default:
        return 'none';
    }
  }
}
