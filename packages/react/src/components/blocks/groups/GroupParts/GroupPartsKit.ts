import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

import { MenuController, SelectOnlyController, observeNarrow, type MenuItemInfo } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { useToolbarRoving, TOOLBAR_CONTROLS } from '../../../../internal/useToolbarRoving';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useIsClient } from '../../../../internal/useIsClient';
import { LiveRegion } from '../../../LiveRegion';
import { useDismiss, useGlideTo, useGlider, usePresence, useStore } from '../../dropdowns/DropdownParts';
import { type GroupGlyph } from './glyphs';
import { SelectPanel } from './SelectPanel';
import { MenuPanel } from './MenuPanel';

export { styles as groupStyles, dd as groupDd };

export type { GroupGlyph };

/** A polite live region and the function that speaks into it. */
export function useAnnounce(): [(message: string) => void, ReactNode] {
  const [state, set] = useState({ m: '', n: 0 });
  const say = useCallback((m: string) => set((s) => ({ m, n: s.n + 1 })), []);
  return [say, createElement(LiveRegion, { key: `live${state.n}`, role: 'status', message: state.m })];
}

/* ── toggle groups ─────────────────────────────────────────── */

export interface ToggleItem {
  key: string;
  label?: ReactNode;
  glyph?: GroupGlyph;
  /** The accessible name when the button shows only a glyph. */
  name?: string;
  keyshortcuts?: string | undefined;
  /** Square 36px cell with text ("S", "M", "L"). */
  square?: boolean;
}

/** One choice of a capsule radio group. */
export interface CapsuleOption {
  value: string;
  label: ReactNode;
  /** The short label on a narrow card. */
  short?: ReactNode;
  extra?: ReactNode;
}

/* ── popovers: a select-only combobox and a menu button ────── */

/**
 * A list or menu opened from a field becomes a bottom sheet in a narrow block (the dropdown stylesheet draws
 * it). Drawn where it opened it would hang from the field, so it is drawn inside the card instead and the sheet
 * and its scrim hang from the card. Returns the card while the block is narrow, else nothing.
 */
function useSheetHost(anchorRef: RefObject<HTMLElement | null>) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const root = anchorRef.current?.closest<HTMLElement>(`.${dd.root}`);
    const shell = anchorRef.current?.closest<HTMLElement>(`.${styles.shell}`);
    if (!root || !shell) return undefined;
    return observeNarrow(root, 560, (narrow) => setHost(narrow ? shell : null));
  }, [anchorRef]);
  useEffect(() => {
    ref.current = host;
  }, [host]);
  return { host, ref };
}

export interface SelectPopOptions {
  title: string;
  anchorRef: RefObject<HTMLElement | null>;
  /** The text type-ahead matches, one entry per option. */
  labels: readonly string[];
  selected: number;
  onPick: (index: number) => void;
  /** The content of option `i` between the glyph slot and the check. */
  row: (index: number) => ReactNode;
  width?: number;
  /** Hang from the end of the anchor instead of its start. */
  end?: boolean;
  hints: { move: string; pick: string; close: string };
  say?: ((message: string) => void) | undefined;
  className?: string;
  /** Four columns (glyph, text, code, check). */
  wide?: boolean;
}

export interface PopTrigger {
  ref: RefObject<HTMLButtonElement>;
  role?: 'combobox';
  'aria-haspopup': 'listbox' | 'menu';
  'aria-expanded': boolean;
  'aria-controls'?: string | undefined;
  'aria-activedescendant'?: string | undefined;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

/**
 * A select-only combobox (WAI-ARIA APG): focus stays on the trigger, the arrows, Home,
 * End and type-ahead move through the options, Enter picks, Escape closes. In a narrow
 * card the list is a bottom sheet.
 */
export function useSelectPop(o: SelectPopOptions): {
  trigger: PopTrigger;
  panel: ReactNode;
  open: boolean;
} {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;
  const listRef = useRef<HTMLDivElement>(null);
  const scrRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLSpanElement>(null);
  const latest = useRef(o);
  latest.current = o;
  const [ctrl] = useState(
    () =>
      new SelectOnlyController(
        { labels: () => latest.current.labels, onChange: (i) => latest.current.onPick(i) },
        { sel: o.selected },
      ),
  );
  const s = useStore(ctrl);
  const { mounted, leaving } = usePresence(s.open);
  useEffect(() => ctrl.setSel(o.selected), [ctrl, o.selected]);
  useEffect(() => {
    if (s.announce) latest.current.say?.(s.announce);
    // speak once per announcement, whatever its text
  }, [s.announceN]);
  const restore = useRef(s.restore);
  useEffect(() => {
    if (restore.current !== s.restore) {
      restore.current = s.restore;
      trigger.current?.focus({ preventScroll: true });
    }
  }, [s.restore]);
  const sheet = useSheetHost(o.anchorRef);
  const isClient = useIsClient();
  useDismiss(s.open, [o.anchorRef, sheet.ref], () => ctrl.close(false));
  const rows = () =>
    listRef.current
      ? Array.from(listRef.current.querySelectorAll<HTMLElement>('[role="option"]'))
      : [];
  const glider = useGlider(
    listRef,
    glRef,
    { itemSelector: '[role="option"]', onClass: dd.glOn! },
    mounted,
  );
  useGlideTo(glider, scrRef, rows, s.active, mounted && s.open, s.kb);
  const lb = `${id}-lb`;
  const panel = mounted
    ? createElement(SelectPanel, {
        pop: {
          ctrl,
          labels: o.labels,
          sel: s.sel,
          active: s.active,
          kb: s.kb,
          listId: lb,
          leaving,
          scrRef,
          listRef,
          glRef,
        },
        title: o.title,
        row: o.row,
        width: o.width,
        end: o.end,
        wide: o.wide,
        hints: o.hints,
      })
    : null;
  return {
    trigger: {
      ref: trigger,
      role: 'combobox',
      'aria-haspopup': 'listbox',
      'aria-expanded': s.open,
      'aria-controls': s.open ? lb : undefined,
      'aria-activedescendant': s.open && s.active >= 0 ? `${lb}-${s.active}` : undefined,
      onClick: () => ctrl.toggle(),
      onKeyDown: (e) => {
        const r = ctrl.key(e.nativeEvent);
        if (r !== 'none') e.preventDefault();
        if (r === 'stop') e.stopPropagation();
      },
    },
    panel: isClient && sheet.host && panel ? createPortal(panel, sheet.host) : panel,
    open: s.open,
  };
}

export interface MenuPopItem {
  key: string;
  /** Text type-ahead matches and the live region says after it ran. */
  label: string;
  done: string;
  node: ReactNode;
  glyph?: GroupGlyph;
  lead?: ReactNode;
  desc?: ReactNode;
  danger?: boolean;
  sep?: boolean;
  /** A single letter that runs the item while the menu is open. */
  hotkey?: string;
  /** What sits at the end of the row (keycaps). */
  trail?: ReactNode;
  /** A radio item (checked when `on`). */
  radio?: boolean;
  on?: boolean;
}

export interface MenuPopOptions {
  title: string;
  anchorRef: RefObject<HTMLElement | null>;
  items: readonly MenuPopItem[];
  onRun: (key: string) => void;
  width?: number;
  end?: boolean;
  hints: { move: string; run: string; close: string };
  /** Called with what the controller announces (the live region of the block). */
  say?: ((message: string) => void) | undefined;
}

/** A menu button (WAI-ARIA APG): focus moves into the menu, arrows wrap, letters type ahead, Escape returns. */
export function useMenuPop(o: MenuPopOptions): {
  trigger: PopTrigger;
  panel: ReactNode;
  open: boolean;
} {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null) as RefObject<HTMLButtonElement>;
  const menuRef = useRef<HTMLDivElement>(null);
  const scrRef = useRef<HTMLDivElement>(null);
  const latest = useRef(o);
  latest.current = o;
  const [ctrl] = useState(
    () =>
      new MenuController({
        items: (): MenuItemInfo[] =>
          latest.current.items.map((it) => ({ key: it.key, label: it.label, done: it.done })),
        onRun: (it) => latest.current.onRun(it.key),
      }),
  );
  const s = useStore(ctrl);
  const { mounted, leaving } = usePresence(s.open);
  useEffect(() => () => ctrl.dispose(), [ctrl]);
  useEffect(() => {
    if (s.announce) latest.current.say?.(s.announce);
    // speak once per announcement, whatever its text
  }, [s.announceN]);
  const restore = useRef(s.restore);
  useEffect(() => {
    if (restore.current !== s.restore) {
      restore.current = s.restore;
      trigger.current?.focus({ preventScroll: true });
    }
  }, [s.restore]);
  const handled = useRef(s.focusTick);
  useEffect(() => {
    if (handled.current === s.focusTick || !mounted) return;
    handled.current = s.focusTick;
    menuRef.current
      ?.querySelectorAll<HTMLElement>('[role^="menuitem"]')
      .item(s.active)
      ?.focus({ preventScroll: true });
  }, [s.focusTick, s.active, mounted]);
  const sheet = useSheetHost(o.anchorRef);
  const isClient = useIsClient();
  useDismiss(s.open, [o.anchorRef, sheet.ref], () => ctrl.close(false));
  const mid = `${id}-menu`;
  const panel = mounted
    ? createElement(MenuPanel, {
        pop: {
          ctrl,
          items: o.items,
          menuId: mid,
          leaving,
          scrRef,
          menuRef,
          onMenuKey: (e: KeyboardEvent) => {
            const hk =
              e.ctrlKey || e.metaKey || e.altKey
                ? -1
                : o.items.findIndex((it) => it.hotkey === e.key.toLowerCase());
            if (hk >= 0) {
              e.preventDefault();
              ctrl.run(hk);
              return;
            }
            const r = ctrl.menuKey(e.nativeEvent);
            if (r !== 'none') e.preventDefault();
            if (r === 'stop') e.stopPropagation();
          },
        },
        title: o.title,
        width: o.width,
        end: o.end,
        hints: o.hints,
      })
    : null;
  return {
    trigger: {
      ref: trigger,
      'aria-haspopup': 'menu',
      'aria-expanded': s.open,
      'aria-controls': s.open ? mid : undefined,
      onClick: () => ctrl.toggle(),
      onKeyDown: (e) => {
        const r = ctrl.buttonKey(e.nativeEvent);
        if (r !== 'none') e.preventDefault();
      },
    },
    panel: isClient && sheet.host && panel ? createPortal(panel, sheet.host) : panel,
    open: s.open,
  };
}

/** Toolbar (WAI-ARIA APG): one tab stop, the arrows move across every button, Home and End jump. */
export function useToolbar() {
  const ref = useRef<HTMLDivElement>(null);
  const stop = useRef<HTMLElement | null>(null);
  const { onKeyDown } = useToolbarRoving(ref);
  const apply = () => {
    const list = Array.from(ref.current?.querySelectorAll<HTMLElement>(TOOLBAR_CONTROLS) ?? []);
    if (!stop.current || !list.includes(stop.current)) stop.current = list[0] ?? null;
    list.forEach((el) => {
      el.tabIndex = el === stop.current ? 0 : -1;
    });
  };
  useIsomorphicLayoutEffect(apply);
  return {
    ref,
    onKeyDown,
    onFocus: (e: FocusEvent<HTMLElement>) => {
      const t = e.target as HTMLElement;
      if (t.matches(TOOLBAR_CONTROLS)) {
        stop.current = t;
        apply();
      }
    },
  };
}

export { DotTag } from '../../dropdowns/DropdownParts';

/** A tween of a number to `to` over ~420ms (instantly under reduced motion). */
export function useTween(onFrame: (n: number) => void) {
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return useCallback(
    (from: number, to: number, done?: () => void) => {
      cancelAnimationFrame(raf.current);
      const reduce =
        typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        onFrame(to);
        done?.();
        return;
      }
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 420);
        onFrame(from + (to - from) * (1 - (1 - k) ** 3));
        if (k < 1) raf.current = requestAnimationFrame(step);
        else done?.();
      };
      raf.current = requestAnimationFrame(step);
    },
    [onFrame],
  );
}
