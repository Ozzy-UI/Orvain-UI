import {
  clampIndex,
  createRowTypeahead,
  DDStore,
  isTypeChar,
  type DDKey,
  type DDKeyResult,
} from './store';

export interface SelectOnlyState {
  open: boolean;
  /** The option the keyboard or pointer is on (`aria-activedescendant`); -1 when closed. */
  active: number;
  /** The active option got there by keyboard (draws the focus ring). */
  kb: boolean;
  /** The picked option; -1 until one is picked. */
  sel: number;
  /** The list was opened at least once (the field reports an error when it closes with nothing picked). */
  touched: boolean;
  /** Counts up whenever focus should go back to the trigger. */
  restore: number;
  announce: string;
  announceN: number;
}

export interface SelectOnlyOptions {
  labels: () => readonly string[];
  /** `1`-`9` pick the nth option straight away. */
  chords?: boolean;
  onChange?: (index: number) => void;
}

/**
 * The model of a select-only combobox (WAI-ARIA APG): focus stays on the
 * trigger, the arrows, Home, End, PageUp/Down and type-ahead move through the
 * options, Enter or Space picks, Tab picks and moves on, Escape closes.
 * Used by the Dropdown field and the Pop-up list.
 */
export class SelectOnlyController extends DDStore<SelectOnlyState> {
  options: SelectOnlyOptions;
  private ahead = createRowTypeahead();

  constructor(options: SelectOnlyOptions, init: { sel?: number; open?: boolean } = {}) {
    super({
      open: !!init.open,
      active: init.open ? Math.max(0, init.sel ?? 0) : -1,
      kb: false,
      sel: init.sel ?? -1,
      touched: false,
      restore: 0,
      announce: '',
      announceN: 0,
    });
    this.options = options;
  }

  private say(message: string) {
    this.set({ announce: message, announceN: this.state.announceN + 1 });
  }

  open(start: number | null = null, kb = false) {
    if (this.state.open) return;
    const n = this.options.labels().length;
    const at = start ?? (this.state.sel >= 0 ? this.state.sel : 0);
    this.set({ open: true, active: Math.max(0, Math.min(n - 1, at)), kb });
  }

  /** `silent`: closed by the block (it turned narrow), not by the reader, so no error. */
  close(restore = false, silent = false) {
    if (!this.state.open) return;
    this.set({
      open: false,
      active: -1,
      kb: false,
      touched: silent ? this.state.touched : true,
      restore: restore ? this.state.restore + 1 : this.state.restore,
    });
  }

  /** Sets the picked option without a change event (a controlled value). */
  setSel(i: number) {
    if (i !== this.state.sel) this.set({ sel: i });
  }

  toggle() {
    if (this.state.open) this.close(true);
    else this.open();
  }

  setActive(i: number, kb = false) {
    const n = this.options.labels().length;
    if (!this.state.open || !n) return;
    const a = Math.max(0, Math.min(n - 1, i));
    if (a === this.state.active && kb === this.state.kb) return;
    this.set({ active: a, kb });
  }

  commit(i: number, restore = false) {
    const labels = this.options.labels();
    if (i < 0 || i >= labels.length) return;
    this.set({ sel: i });
    this.options.onChange?.(i);
    this.say(`${labels[i]} selected`);
    this.close(restore);
  }

  /** The keyboard model. Returns what the view does with the event. */
  key(e: DDKey): DDKeyResult {
    const labels = this.options.labels();
    const n = labels.length;
    const { open, active, sel } = this.state;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(e.key)) {
        this.open(
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : e.key === 'ArrowUp' && sel < 0
                ? n - 1
                : null,
          e.key !== 'Enter' && e.key !== ' ',
        );
        return 'prevent';
      }
      if (isTypeChar(e)) {
        const i = this.ahead(e.key, labels, sel);
        if (i >= 0) {
          this.open(i, true);
          return 'prevent';
        }
      }
      return 'none';
    }
    switch (e.key) {
      case 'ArrowDown':
        if (!e.altKey) this.setActive(clampIndex(active, 1, n), true);
        return 'prevent';
      case 'ArrowUp':
        if (e.altKey) this.commit(active);
        else this.setActive(clampIndex(active, -1, n), true);
        return 'prevent';
      case 'Home':
        this.setActive(0, true);
        return 'prevent';
      case 'End':
        this.setActive(n - 1, true);
        return 'prevent';
      case 'PageDown':
        this.setActive(clampIndex(active, 10, n), true);
        return 'prevent';
      case 'PageUp':
        this.setActive(clampIndex(active, -10, n), true);
        return 'prevent';
      case 'Enter':
      case ' ':
        this.commit(active);
        return 'prevent';
      case 'Escape':
        this.close(false);
        return 'stop';
      case 'Tab':
        this.commit(active);
        return 'none';
      default:
        if (this.options.chords && /^[1-9]$/.test(e.key) && +e.key <= n) {
          this.commit(+e.key - 1);
          return 'prevent';
        }
        if (isTypeChar(e)) {
          const i = this.ahead(e.key, labels, active);
          if (i >= 0) this.setActive(i, true);
          return 'prevent';
        }
        return 'none';
    }
  }
}
