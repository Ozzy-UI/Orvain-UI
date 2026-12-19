import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import { nextChartIndex, nextGridCell } from '@orvain/utils';
import { useControllableState } from './useControllableState';

export interface ChartInteractionOptions {
  /** Number of focusable data points. */
  count: number;
  /** Controlled selected index (`null` = none). */
  selectedIndex?: number | null | undefined;
  /** Initial selected index when uncontrolled. */
  defaultSelectedIndex?: number | null | undefined;
  /** Called when a data point is selected (click, Enter, Space). */
  onSelectedIndexChange?: ((index: number | null) => void) | undefined;
  /** Keep the ForceTip of the selected point open while nothing else is hovered or focused. */
  pinSelectedTip?: boolean;
  /** Focus index of the selected item when they differ (grouped bars: first bar of the group). */
  focusOfSelected?: (selected: number) => number;
  /** Points laid out row by row, this many per row: the keys follow the APG
   *  grid model (↑/↓ change row, Ctrl+Home / Ctrl+End, Page Up / Page Down). */
  columns?: number | undefined;
  /** The points are not elements (the engine's SVG marks): the host is the one tab stop,
   *  `show` / `clear` move the active point and the keys walk it without focusing anything. */
  virtual?: boolean;
  /** The chart's own arrow-key model: the index to move to, or null to leave the key to the default one. */
  nav?: ((key: string, from: number) => number | null) | undefined;
  /** Where the first arrow key lands when nothing is active (`virtual`). */
  start?: number | null | undefined;
  /** Enter / Space on the active point (`virtual`): return true when it was handled. */
  onActivate?: ((index: number) => boolean) | undefined;
  /** A key moved the active point (`virtual`): do what showing it takes (place the card, announce it). Default: `show(index, 'keyboard')`. */
  onNavigate?: ((index: number) => void) | undefined;
}

/** The key-driven target: where a navigation key moves the active point (`from` null: none yet), or null. One model for the roving tab stop and the virtual one. */
export function chartKeyTarget(
  key: string,
  from: number | null,
  o: { count: number; columns?: number | undefined; ctrl?: boolean; nav?: ChartInteractionOptions['nav']; start?: number | null | undefined },
): number | null {
  if (from == null && o.start != null && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return o.start;
  const own = o.nav && from != null ? o.nav(key, from) : null;
  const next =
    own != null
      ? own
      : o.columns
        ? nextGridCell(key, from ?? 0, o.columns, o.count, !!o.ctrl)
        : nextChartIndex(key, from ?? -1, o.count);
  if (next == null) return null;
  return from == null && (key === 'ArrowRight' || key === 'ArrowDown') ? 0 : next;
}

/**
 * Shared interaction model of the composed charts (WAI-ARIA APG roving
 * tabindex): one tab stop on the data points, ←/→ (↑/↓) move it, Home/End
 * jump, Enter/Space select (handled by ChartBarHover), Escape hides the
 * ForceTip. Exactly one ForceTip is open at a time: the hovered point, else
 * the focused one, else (when pinned) the selected one.
 */
export function useChartInteraction({
  count,
  selectedIndex,
  defaultSelectedIndex = null,
  onSelectedIndexChange,
  pinSelectedTip = false,
  focusOfSelected = (i) => i,
  columns,
  virtual = false,
  nav,
  start,
  onActivate,
  onNavigate,
}: ChartInteractionOptions) {
  const [selected, setSelected] = useControllableState<number | null>({
    value: selectedIndex,
    defaultValue: defaultSelectedIndex,
    onChange: onSelectedIndexChange,
    name: 'chart selectedIndex',
  });
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [rovingIndex, setRovingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [via, setVia] = useState<'pointer' | 'keyboard' | null>(null);
  // legend: hidden series
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const toggleSeries = useCallback((key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);
  const refs = useRef<(HTMLElement | null)[]>([]);

  const tabStop = Math.min(
    Math.max(rovingIndex ?? (selected !== null ? focusOfSelected(selected) : 0), 0),
    Math.max(count - 1, 0),
  );

  const select = (index: number | null) => setSelected(index);

  const active =
    hoverIndex ?? focusIndex ?? (pinSelectedTip && selected !== null ? focusOfSelected(selected) : null);
  const tipOpenFor = (index: number) => !dismissed && active === index;

  const refFor = (index: number) => (el: HTMLElement | null) => {
    refs.current[index] = el;
  };

  const handlersFor = (index: number) => ({
    onMouseEnter: () => {
      setHoverIndex(index);
      setDismissed(false);
    },
    onMouseLeave: () => {
      setHoverIndex((h) => (h === index ? null : h));
      setDismissed(false);
    },
    onFocus: () => {
      setFocusIndex(index);
      setRovingIndex(index);
      setDismissed(false);
    },
    onBlur: () => {
      setFocusIndex((f) => (f === index ? null : f));
    },
  });

  /** `virtual`: make `index` the active point, reached by the pointer or the keys. */
  const show = (index: number, how: 'pointer' | 'keyboard') => {
    setVia(how);
    setDismissed(false);
    if (how === 'pointer') {
      setHoverIndex(index);
      setFocusIndex(null);
    } else {
      setFocusIndex(index);
      setHoverIndex(null);
    }
  };
  /** `virtual`: no active point. */
  const clear = useCallback(() => {
    setHoverIndex(null);
    setFocusIndex(null);
    setVia(null);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      if (virtual) clear();
      else setDismissed(true);
      return;
    }
    if (virtual) {
      const at = active;
      if ((event.key === 'Enter' || event.key === ' ') && at != null && onActivate?.(at)) {
        event.preventDefault();
        return;
      }
      const next = chartKeyTarget(event.key, at, { count, columns, ctrl: event.ctrlKey || event.metaKey, nav, start });
      if (next === null) return;
      event.preventDefault();
      if (onNavigate) onNavigate(next);
      else show(next, 'keyboard');
      return;
    }
    const next = chartKeyTarget(event.key, focusIndex ?? tabStop, { count, columns, ctrl: event.ctrlKey || event.metaKey });
    if (next === null) return;
    event.preventDefault();
    setRovingIndex(next);
    refs.current[next]?.focus();
  };

  /** Move the roving tab stop to `index` and focus it (axis-label clicks). */
  const focus = (index: number) => {
    setRovingIndex(index);
    refs.current[index]?.focus();
  };

  return {
    selected,
    select,
    focus,
    tabStop,
    tabIndexFor: (index: number) => (index === tabStop ? 0 : -1),
    tipOpenFor,
    refFor,
    handlersFor,
    onKeyDown,
    active,
    via,
    show,
    clear,
    hidden,
    toggleSeries,
  };
}

/**
 * Index of the axis label a click landed on: the direct child of the
 * labels row (`currentTarget`) that contains the click target, or `null`.
 */
export function chartLabelIndexOf(target: unknown, row: Element): number | null {
  let el = target instanceof Element ? target : null;
  while (el && el.parentElement !== row) el = el.parentElement;
  return el ? Array.prototype.indexOf.call(row.children, el) : null;
}
