import {
  createRowTypeahead,
  DDStore,
  isTypeChar,
  reducedMotionNow,
  wrapIndex,
  type DDKey,
  type DDKeyResult,
} from './store';

export interface MenuToast {
  id: number;
  message: string;
  undo: boolean;
  undone: boolean;
}

export interface ToastFields {
  toast: MenuToast | null;
  announce: string;
  announceN: number;
}

/**
 * A store that answers under its button: a confirmation with an optional Undo that
 * clears itself, and a polite live-region message. The Take action menus and the
 * Command menu share it.
 */
export abstract class ToastStore<S extends ToastFields> extends DDStore<S> {
  protected timer: ReturnType<typeof setTimeout> | undefined;
  private seq = 0;
  /** How long the confirmation stays, in ms. */
  toastMs = 6000;
  /** What the confirmation says after Undo. */
  undoneText = 'Undone';
  /** Undo clears the confirmation at once (the live region still says what was undone). */
  quietUndo = false;
  protected onUndo: (() => void) | undefined;

  dispose() {
    if (this.timer) clearTimeout(this.timer);
  }

  protected say(message: string) {
    this.set({ announce: message, announceN: this.state.announceN + 1 } as unknown as Partial<S>);
  }

  protected showToast(t: { message: string; undo: boolean }, onUndo?: () => void) {
    if (this.timer) clearTimeout(this.timer);
    this.seq += 1;
    this.onUndo = onUndo;
    this.set({
      toast: { id: this.seq, message: t.message, undo: t.undo, undone: false },
    } as unknown as Partial<S>);
    this.say(t.undo ? `${t.message}. Undo is available.` : t.message);
    this.timer = setTimeout(() => this.dismissToast(), this.toastMs);
  }

  dismissToast() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    if (this.state.toast) this.set({ toast: null } as unknown as Partial<S>);
  }

  undo() {
    const t = this.state.toast;
    if (!t || t.undone) return;
    this.onUndo?.();
    this.say(this.undoneText);
    if (this.quietUndo) {
      this.dismissToast();
      return;
    }
    this.set({
      toast: { ...t, message: this.undoneText, undo: false, undone: true },
    } as unknown as Partial<S>);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.dismissToast(), reducedMotionNow() ? 600 : 1400);
  }
}

export interface MenuState extends ToastFields {
  open: boolean;
  /** The item that holds focus (roving); -1 when none. */
  active: number;
  /** Counts up whenever the item at `active` should take DOM focus. */
  focusTick: number;
  /** Counts up whenever focus should go back to the button. */
  restore: number;
}

export interface MenuItemInfo {
  key: string;
  /** Text type-ahead matches against. */
  label: string;
  /** The confirmation after it ran. */
  done: string;
  undo?: boolean;
}

export interface MenuOptions {
  items: () => readonly MenuItemInfo[];
  /** Words of the confirmation after Undo. */
  undone?: string;
  /** Called when an item ran. */
  onRun?: (item: MenuItemInfo) => void;
  /** Called when Undo was pressed on the confirmation. */
  onUndo?: (item: MenuItemInfo) => void;
}

/**
 * The model of a menu button (WAI-ARIA APG): Enter, Space or the down arrow open
 * the menu on its first item, the up arrow on the last; the arrows wrap, Home and
 * End jump, letters type ahead, Escape closes and returns to the button, Tab
 * closes. Running an item closes the menu and answers under the button, with
 * Undo where it makes sense.
 */
export class MenuController extends ToastStore<MenuState> {
  options: MenuOptions;
  private ahead = createRowTypeahead();

  constructor(options: MenuOptions, init: { open?: boolean } = {}) {
    super({
      open: !!init.open,
      active: -1,
      focusTick: 0,
      restore: 0,
      toast: null,
      announce: '',
      announceN: 0,
    });
    this.options = options;
  }

  open(where: 'first' | 'last' = 'first', focus = true) {
    if (this.state.open) return;
    const n = this.options.items().length;
    this.set({
      open: true,
      active: focus ? (where === 'last' ? n - 1 : 0) : -1,
      focusTick: focus ? this.state.focusTick + 1 : this.state.focusTick,
    });
  }

  close(restore = false) {
    if (!this.state.open) return;
    this.set({
      open: false,
      active: -1,
      restore: restore ? this.state.restore + 1 : this.state.restore,
    });
  }

  toggle() {
    if (this.state.open) this.close(true);
    else this.open('first', true);
  }

  focusItem(i: number) {
    this.set({ active: i, focusTick: this.state.focusTick + 1 });
  }

  /** The pointer or focus is on an item (no focus request). */
  hover(i: number) {
    if (i !== this.state.active) this.set({ active: i });
  }

  run(i: number) {
    const item = this.options.items()[i];
    if (!item) return;
    this.options.onRun?.(item);
    this.close(true);
    this.undoneText = this.options.undone ?? 'Undone';
    this.showToast({ message: item.done, undo: !!item.undo }, () => this.options.onUndo?.(item));
  }

  /** Keys on the button while the menu is closed. */
  buttonKey(e: DDKey): DDKeyResult {
    if (this.state.open) return 'none';
    if (e.key === 'ArrowDown') {
      this.open('first');
      return 'prevent';
    }
    if (e.key === 'ArrowUp') {
      this.open('last');
      return 'prevent';
    }
    return 'none';
  }

  /** Keys inside the open menu. */
  menuKey(e: DDKey): DDKeyResult {
    const items = this.options.items();
    const n = items.length;
    const i = this.state.active;
    switch (e.key) {
      case 'Escape':
        this.close(true);
        return 'stop';
      case 'ArrowDown':
        this.focusItem(wrapIndex(i, 1, n));
        return 'prevent';
      case 'ArrowUp':
        this.focusItem(wrapIndex(i < 0 ? 0 : i, -1, n));
        return 'prevent';
      case 'Home':
        this.focusItem(0);
        return 'prevent';
      case 'End':
        this.focusItem(n - 1);
        return 'prevent';
      case 'Tab':
        this.close(false);
        return 'none';
      case 'Enter':
      case ' ':
        if (i >= 0) this.run(i);
        return 'prevent';
      default:
        if (isTypeChar(e)) {
          const j = this.ahead(
            e.key,
            items.map((x) => x.label),
            i,
          );
          if (j >= 0) this.focusItem(j);
          return 'prevent';
        }
        return 'none';
    }
  }
}
