import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue';
import {
  createTypeahead,
  findEnabledIndex,
  keyToMove,
  moveIndex,
  type ListMove,
  type ListOrientation,
} from '@orvain/utils';
import { useControllableState } from './useControllableState';

export type { ListOrientation };
export type ListFocusStrategy = 'roving' | 'activedescendant';

export interface UseListNavigationOptions {
  /** Number of items. */
  count: MaybeRefOrGetter<number>;
  /** Disabled items are skipped by arrows, Home/End and typeahead. */
  isDisabled?: ((index: number) => boolean) | undefined;
  /** Item text for typeahead; without it typeahead is off. */
  getLabel?: ((index: number) => string) | undefined;
  /** Controlled active index (-1 = none), usually `() => props.activeIndex`. */
  activeIndex?: (() => number | undefined) | undefined;
  /** Initial active index while uncontrolled. Default -1. */
  defaultActiveIndex?: number | undefined;
  onActiveIndexChange?: ((index: number) => void) | undefined;
  /** Arrow keys that move: Up/Down (`vertical`, default), Left/Right, or both. */
  orientation?: MaybeRefOrGetter<ListOrientation>;
  /** Arrows wrap from the last item to the first and back. Default `true`. */
  loop?: MaybeRefOrGetter<boolean>;
  /** Left/Right swap in a right-to-left layout. */
  rtl?: MaybeRefOrGetter<boolean>;
  /** Home / End jump to the first / last item. Default `true`. */
  homeEnd?: MaybeRefOrGetter<boolean>;
  /**
   * `roving` (default): the active item has tabindex 0 and receives focus.
   * `activedescendant`: focus stays on the input or list, which points at the
   * active item through `aria-activedescendant`.
   */
  focusStrategy?: MaybeRefOrGetter<ListFocusStrategy>;
  /** DOM id of an item, required for `activedescendant`. */
  getItemId?: ((index: number) => string) | undefined;
  /** An active index that is out of range or disabled resolves to the first enabled item instead of none. */
  fallbackToFirst?: MaybeRefOrGetter<boolean>;
}

export interface ListItemProps {
  id?: string;
  tabindex?: number;
  ref?: (el: unknown) => void;
  onFocus?: () => void;
}

export interface UseListNavigationResult {
  /** The active item, resolved against `count` and disabled items (-1 = none). */
  activeIndex: ComputedRef<number>;
  setActiveIndex: (index: number) => void;
  /** Handles navigation and typeahead keys; returns true (and prevents the default) when it did. */
  onKeyDown: (event: KeyboardEvent) => boolean;
  /** `v-bind` on each item: id (activedescendant) or tabindex, ref and onFocus (roving). */
  getItemProps: (index: number) => ListItemProps;
  /** Value for `aria-activedescendant` on the focused input or list. */
  activeDescendant: ComputedRef<string | undefined>;
  /** Moves as a key would (open a menu on its last item with `move('last')`). */
  move: (to: ListMove) => number;
}

const toElement = (target: unknown): HTMLElement | null => {
  if (target instanceof HTMLElement) return target;
  const el = (target as { $el?: unknown } | null)?.$el;
  return el instanceof HTMLElement ? el : null;
};

/**
 * The WAI-ARIA APG keyboard model for a listbox, menu, toolbar or radio-like
 * group: arrows (per orientation, optionally wrapping), Home/End and
 * typeahead, skipping disabled items, in either focus strategy. Same
 * contract as the React hook. It owns the active index (controllable) but
 * not selection, which stays with the component.
 */
export function useListNavigation({
  count,
  isDisabled,
  getLabel,
  activeIndex: activeIndexProp = () => undefined,
  defaultActiveIndex = -1,
  onActiveIndexChange,
  orientation = 'vertical',
  loop = true,
  rtl = false,
  homeEnd = true,
  focusStrategy = 'roving',
  getItemId,
  fallbackToFirst = false,
}: UseListNavigationOptions): UseListNavigationResult {
  const [stored, setStored] = useControllableState({
    value: activeIndexProp,
    defaultValue: defaultActiveIndex,
    onChange: onActiveIndexChange,
    name: 'useListNavigation activeIndex',
  });
  const disabled = isDisabled ?? (() => false);
  const total = () => toValue(count);
  const roving = () => toValue(focusStrategy) === 'roving';

  // Derived: a filtered or shrunk list never shows a stale index.
  const activeIndex = computed(() => {
    const i = stored.value;
    if (i >= 0 && i < total() && !disabled(i)) return i;
    return toValue(fallbackToFirst) ? findEnabledIndex(total(), disabled, 0, 1, false) : -1;
  });

  const items = new Map<number, HTMLElement>();
  const typeahead = createTypeahead();

  const go = (index: number) => {
    if (index < 0) return index;
    setStored(index);
    if (roving()) items.get(index)?.focus();
    return index;
  };

  const move = (to: ListMove) => go(moveIndex(to, activeIndex.value, total(), disabled, toValue(loop)));

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return false;
    const to = keyToMove(event.key, toValue(orientation), toValue(rtl), toValue(homeEnd));
    if (to) {
      typeahead.reset();
      if (total() <= 0) return false;
      event.preventDefault();
      move(to);
      return true;
    }
    if (!getLabel) return false;
    const match = typeahead.handle(event.key, activeIndex.value, total(), getLabel, disabled);
    if (match === null) return false;
    event.preventDefault();
    go(match);
    return true;
  };

  // Roving: with nothing active, the first enabled item is the Tab stop.
  const tabStop = computed(() =>
    activeIndex.value >= 0 ? activeIndex.value : findEnabledIndex(total(), disabled, 0, 1, false),
  );

  const getItemProps = (index: number): ListItemProps => {
    if (!roving()) return getItemId ? { id: getItemId(index) } : {};
    return {
      tabindex: index === tabStop.value ? 0 : -1,
      ref: (target) => {
        const el = toElement(target);
        if (el) items.set(index, el);
        else items.delete(index);
      },
      onFocus: () => {
        if (index !== activeIndex.value) setStored(index);
      },
    };
  };

  const activeDescendant = computed(() =>
    !roving() && activeIndex.value >= 0 && getItemId ? getItemId(activeIndex.value) : undefined,
  );

  return { activeIndex, setActiveIndex: (index) => setStored(index), onKeyDown, getItemProps, activeDescendant, move };
}
