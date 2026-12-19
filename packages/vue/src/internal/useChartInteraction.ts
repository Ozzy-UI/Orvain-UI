import { computed, ref, type ComponentPublicInstance } from 'vue';
import { nextChartIndex, nextGridCell } from '@orvain/utils';
import { useControllableState } from './useControllableState';

interface Focusable {
  focus(): void;
}

const isFocusable = (el: object): el is Focusable => typeof (el as Partial<Focusable>).focus === 'function';

export interface ChartInteractionOptions {
  /** Number of focusable data points. */
  count: () => number;
  /** Controlled selected index (`undefined` = uncontrolled, `null` = none). */
  selectedIndex?: () => number | null | undefined;
  /** Initial selected index when uncontrolled. */
  defaultSelectedIndex?: () => number | null | undefined;
  /** Called when a data point is selected (click, Enter, Space). */
  onSelect?: (index: number) => void;
  /** Called on every selection change, including clearing it (`null`). */
  onSelectionChange?: (index: number | null) => void;
  /** Keep the ForceTip of the selected point open while nothing else is hovered or focused. */
  pinSelectedTip?: () => boolean;
  /** Focus index of the selected item when they differ (grouped bars: first bar of the group). */
  focusOfSelected?: (selected: number) => number;
  /** Points laid out row by row, this many per row: the keys follow the APG
   *  grid model (↑/↓ change row, Ctrl+Home / Ctrl+End, Page Up / Page Down). */
  columns?: () => number | undefined;
  /** The points are not elements (the engine's SVG marks): the host is the one tab stop,
   *  `show` / `clear` move the active point and the keys walk it without focusing anything. */
  virtual?: boolean;
  /** The chart's own arrow-key model: the index to move to, or null to leave the key to the default one. */
  nav?: () => ((key: string, from: number) => number | null) | undefined;
  /** Where the first arrow key lands when nothing is active (`virtual`). */
  start?: () => number | null | undefined;
  /** Enter / Space on the active point (`virtual`): return true when it was handled. */
  onActivate?: (index: number) => boolean;
  /** A key moved the active point (`virtual`): do what showing it takes (place the card, announce it). Default: `show(index, 'keyboard')`. */
  onNavigate?: (index: number) => void;
}

/** The key-driven target: where a navigation key moves the active point (`from` null: none yet), or null. One model for the roving tab stop and the virtual one. */
export function chartKeyTarget(
  key: string,
  from: number | null,
  o: {
    count: number;
    columns?: number | undefined;
    ctrl?: boolean;
    nav?: ((key: string, from: number) => number | null) | undefined;
    start?: number | null | undefined;
  },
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
 * the focused one, else (when pinned) the selected one. Mirrors the React hook.
 */
export function useChartInteraction(options: ChartInteractionOptions) {
  const focusOfSelected = options.focusOfSelected ?? ((i: number) => i);
  const [selected, setSelected] = useControllableState<number | null>({
    value: options.selectedIndex ?? (() => undefined),
    defaultValue: () => options.defaultSelectedIndex?.() ?? null,
    onChange: (index) => {
      options.onSelectionChange?.(index);
      if (index !== null) options.onSelect?.(index);
    },
    name: 'chart selectedIndex',
  });
  const focusIndex = ref<number | null>(null);
  const rovingIndex = ref<number | null>(null);
  const hoverIndex = ref<number | null>(null);
  const dismissed = ref(false);
  const via = ref<'pointer' | 'keyboard' | null>(null);
  // legend: hidden series
  const hidden = ref<ReadonlySet<string>>(new Set());
  function toggleSeries(key: string) {
    const next = new Set(hidden.value);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    hidden.value = next;
  }
  // A data point is an element (heatmap cell) or a ChartBarHover, which
  // exposes focus() for its column (its $el is the frame around it).
  const els: (Focusable | null)[] = [];

  const tabStop = computed(() =>
    Math.min(
      Math.max(rovingIndex.value ?? (selected.value !== null ? focusOfSelected(selected.value) : 0), 0),
      Math.max(options.count() - 1, 0),
    ),
  );

  const select = (index: number | null) => setSelected(index);

  const active = computed(
    () =>
      hoverIndex.value ??
      focusIndex.value ??
      (options.pinSelectedTip?.() && selected.value !== null ? focusOfSelected(selected.value) : null),
  );
  const tipOpenFor = (index: number) => !dismissed.value && active.value === index;
  const tabIndexFor = (index: number) => (index === tabStop.value ? 0 : -1);

  const refFor = (index: number) => (el: Element | ComponentPublicInstance | null) => {
    els[index] = el && '$el' in el && !isFocusable(el) ? (el.$el as HTMLElement) : (el as Focusable | null);
  };

  const handlersFor = (index: number) => ({
    onMouseenter: () => {
      hoverIndex.value = index;
      dismissed.value = false;
    },
    onMouseleave: () => {
      if (hoverIndex.value === index) hoverIndex.value = null;
      dismissed.value = false;
    },
    onFocus: () => {
      focusIndex.value = index;
      rovingIndex.value = index;
      dismissed.value = false;
    },
    onBlur: () => {
      if (focusIndex.value === index) focusIndex.value = null;
    },
  });

  /** `virtual`: make `index` the active point, reached by the pointer or the keys. */
  function show(index: number, how: 'pointer' | 'keyboard') {
    via.value = how;
    dismissed.value = false;
    if (how === 'pointer') {
      hoverIndex.value = index;
      focusIndex.value = null;
    } else {
      focusIndex.value = index;
      hoverIndex.value = null;
    }
  }
  /** `virtual`: no active point. */
  function clear() {
    hoverIndex.value = null;
    focusIndex.value = null;
    via.value = null;
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      if (options.virtual) clear();
      else dismissed.value = true;
      return;
    }
    const columns = options.columns?.();
    const ctrl = event.ctrlKey || event.metaKey;
    if (options.virtual) {
      const at = active.value;
      if ((event.key === 'Enter' || event.key === ' ') && at != null && options.onActivate?.(at)) {
        event.preventDefault();
        return;
      }
      const next = chartKeyTarget(event.key, at, { count: options.count(), columns, ctrl, nav: options.nav?.(), start: options.start?.() });
      if (next === null) return;
      event.preventDefault();
      if (options.onNavigate) options.onNavigate(next);
      else show(next, 'keyboard');
      return;
    }
    const next = chartKeyTarget(event.key, focusIndex.value ?? tabStop.value, { count: options.count(), columns, ctrl });
    if (next === null) return;
    event.preventDefault();
    rovingIndex.value = next;
    els[next]?.focus();
  }

  /** Move the roving tab stop to `index` and focus it (axis-label clicks). */
  function focus(index: number) {
    rovingIndex.value = index;
    els[index]?.focus();
  }

  return { selected, select, focus, tabIndexFor, tipOpenFor, refFor, handlersFor, onKeydown, active, via, show, clear, hidden, toggleSeries };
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
