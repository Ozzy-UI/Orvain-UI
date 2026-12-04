import type { DDCommand } from './data';
import { ToastStore, type ToastFields } from './menu';
import { wrapIndex, type DDKey, type DDKeyResult } from './store';

export interface CommandRow {
  /** Command key, or `search` for the "search files" row. */
  key: string;
  command: DDCommand | null;
  index: number;
}

export interface CommandGroup {
  title: string;
  rows: CommandRow[];
}

export interface CommandView {
  groups: CommandGroup[];
  rows: CommandRow[];
  empty: boolean;
}

const matches = (c: DDCommand, q: string) =>
  !q || `${c.title} ${c.keywords}`.toLowerCase().includes(q.toLowerCase());

export interface CommandState extends ToastFields {
  open: boolean;
  query: string;
  active: number;
  /** Counts up whenever the field should take focus (⌘ K). */
  focusTick: number;
  /** Counts up whenever focus should go back to the field. */
  restore: number;
}

export interface CommandOptions {
  commands: () => readonly DDCommand[];
  /** "Searching files for “q”" */
  searching: (query: string) => string;
  /** "Undid Share screen" */
  undid: (command: DDCommand) => string;
}

/**
 * The model of the Command menu (WAI-ARIA APG combobox with a listbox): the field
 * filters the commands as you type, the arrows, Home and End move, Enter runs,
 * Escape closes and then clears. The chords run a command from anywhere in the
 * block. Running answers under the field with Undo.
 */
export class CommandController extends ToastStore<CommandState> {
  options: CommandOptions;

  constructor(options: CommandOptions, init: { open?: boolean } = {}) {
    super({
      open: !!init.open,
      query: '',
      active: 0,
      focusTick: 0,
      restore: 0,
      toast: null,
      announce: '',
      announceN: 0,
    });
    this.options = options;
    this.toastMs = 4200;
    this.quietUndo = true;
  }

  view(): CommandView {
    const q = this.state.query.trim();
    const list = this.options.commands().filter((c) => matches(c, q));
    if (!list.length) {
      const row: CommandRow = { key: 'search', command: null, index: 0 };
      return { groups: [], rows: [row], empty: true };
    }
    const groups: CommandGroup[] = [];
    const rows: CommandRow[] = [];
    list.forEach((c, i) => {
      const row: CommandRow = { key: c.key, command: c, index: i };
      rows.push(row);
      let g = groups[groups.length - 1];
      if (!g || g.title !== c.group) {
        g = { title: c.group, rows: [] };
        groups.push(g);
      }
      g.rows.push(row);
    });
    return { groups, rows, empty: false };
  }

  open() {
    if (this.state.open) return;
    this.set({ open: true });
  }

  close(restore = false) {
    if (!this.state.open) return;
    this.set({ open: false, restore: restore ? this.state.restore + 1 : this.state.restore });
  }

  focusField() {
    this.set({ open: true, focusTick: this.state.focusTick + 1 });
  }

  setQuery(query: string) {
    this.set({ query, active: 0, open: true });
  }

  setActive(i: number) {
    if (i !== this.state.active) this.set({ active: i });
  }

  runRow(i: number) {
    const v = this.view();
    const row = v.rows[i];
    const q = this.state.query.trim();
    this.set({ query: '' });
    this.close(true);
    if (!row || !row.command) {
      this.showToast({ message: this.options.searching(q), undo: false });
      return;
    }
    this.runCommand(row.command);
  }

  runCommand(c: DDCommand) {
    this.set({ query: '' });
    this.undoneText = this.options.undid(c);
    this.showToast({ message: c.done, undo: true });
  }

  /** A ⌘/Ctrl chord pressed in the block; true when it ran a command. */
  chord(e: DDKey): boolean {
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey) return false;
    const c = this.options.commands().find((x) => x.code === e.code && x.alt === !!e.altKey);
    if (!c) return false;
    this.close(false);
    this.runCommand(c);
    return true;
  }

  key(e: DDKey): DDKeyResult {
    const { open, query, active } = this.state;
    const n = this.view().rows.length;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!open) {
          this.set({ open: true, active: e.key === 'ArrowUp' ? n - 1 : 0 });
        } else this.setActive(wrapIndex(active, e.key === 'ArrowDown' ? 1 : -1, n));
        return 'prevent';
      case 'Home':
      case 'End':
        if (open && !query) {
          this.setActive(e.key === 'Home' ? 0 : n - 1);
          return 'prevent';
        }
        return 'none';
      case 'Enter':
        if (open) this.runRow(active);
        else this.open();
        return 'prevent';
      case 'Escape':
        if (open) this.close(true);
        else if (query) this.set({ query: '' });
        return 'prevent';
      case 'Tab':
        this.close(false);
        return 'none';
      default:
        return 'none';
    }
  }
}
