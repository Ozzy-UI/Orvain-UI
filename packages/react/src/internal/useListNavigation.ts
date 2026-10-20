import { useCallback, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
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
  count: number;
  /** Disabled items are skipped by arrows, Home/End and typeahead. */
  isDisabled?: ((index: number) => boolean) | undefined;
  /** Item text for typeahead; without it typeahead is off. */
  getLabel?: ((index: number) => string) | undefined;
  /** Controlled active index (-1 = none). */
  activeIndex?: number | undefined;
  /** Initial active index while uncontrolled. Default -1. */
  defaultActiveIndex?: number | undefined;
  onActiveIndexChange?: ((index: number) => void) | undefined;
  /** Arrow keys that move: Up/Down (`vertical`, default), Left/Right, or both. */
  orientation?: ListOrientation | undefined;
  /** Arrows wrap from the last item to the first and back. Default `true`. */
  loop?: boolean | undefined;
  /** Left/Right swap in a right-to-left layout. */
  rtl?: boolean | undefined;
  /** Home / End jump to the first / last item. Default `true`. */
  homeEnd?: boolean | undefined;
  /**
   * `roving` (default): the active item has tabIndex 0 and receives focus.
   * `activedescendant`: focus stays on the input or list, which points at the
   * active item through `aria-activedescendant`.
   */
  focusStrategy?: ListFocusStrategy | undefined;
  /** DOM id of an item, required for `activedescendant`. */
  getItemId?: ((index: number) => string) | undefined;
  /** An active index that is out of range or disabled resolves to the first enabled item instead of none. */
  fallbackToFirst?: boolean | undefined;
}

export interface ListItemProps {
  id?: string;
  tabIndex?: number;
  ref?: (el: HTMLElement | null) => void;
  onFocus?: () => void;
}

export interface UseListNavigationResult {
  /** The active item, resolved against `count` and disabled items (-1 = none). */
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  /** Handles navigation and typeahead keys; returns true (and prevents the default) when it did. */
  onKeyDown: (event: ReactKeyboardEvent | KeyboardEvent) => boolean;
  /** Spread on each item: id (activedescendant) or tabIndex, ref and onFocus (roving). */
  getItemProps: (index: number) => ListItemProps;
  /** Value for `aria-activedescendant` on the focused input or list. */
  activeDescendant: string | undefined;
  /** Moves as a key would (open a menu on its last item with `move('last')`). */
  move: (to: ListMove) => number;
}

/**
 * The WAI-ARIA APG keyboard model for a listbox, menu, toolbar or radio-like
 * group: arrows (per orientation, optionally wrapping), Home/End and
 * typeahead, skipping disabled items, in either focus strategy. It owns the
 * active index (controllable) but not selection, which stays with the
 * component.
 */
export function useListNavigation({
  count,
  isDisabled,
  getLabel,
  activeIndex: activeIndexProp,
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
  // Derived during render: a filtered or shrunk list never shows a stale index.
  const valid = stored >= 0 && stored < count && !disabled(stored);
  const activeIndex = valid ? stored : fallbackToFirst ? findEnabledIndex(count, disabled, 0, 1, false) : -1;

  const items = useRef(new Map<number, HTMLElement>());
  const typeahead = useRef(createTypeahead());
  const roving = focusStrategy === 'roving';

  const go = (index: number) => {
    if (index < 0) return index;
    setStored(index);
    if (roving) items.current.get(index)?.focus();
    return index;
  };

  const move = (to: ListMove) => go(moveIndex(to, activeIndex, count, disabled, loop));

  const onKeyDown = (event: ReactKeyboardEvent | KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return false;
    const to = keyToMove(event.key, orientation, rtl, homeEnd);
    if (to) {
      typeahead.current.reset();
      if (count <= 0) return false;
      event.preventDefault();
      move(to);
      return true;
    }
    if (!getLabel) return false;
    const match = typeahead.current.handle(event.key, activeIndex, count, getLabel, disabled);
    if (match === null) return false;
    event.preventDefault();
    go(match);
    return true;
  };

  const setActiveIndex = useCallback((index: number) => setStored(index), [setStored]);

  // Roving: with nothing active, the first enabled item is the Tab stop.
  const tabStop = activeIndex >= 0 ? activeIndex : findEnabledIndex(count, disabled, 0, 1, false);

  const getItemProps = (index: number): ListItemProps => {
    if (!roving) return getItemId ? { id: getItemId(index) } : {};
    return {
      tabIndex: index === tabStop ? 0 : -1,
      ref: (el) => {
        if (el) items.current.set(index, el);
        else items.current.delete(index);
      },
      onFocus: () => {
        if (index !== activeIndex) setStored(index);
      },
    };
  };

  const activeDescendant =
    !roving && activeIndex >= 0 && getItemId ? getItemId(activeIndex) : undefined;

  return { activeIndex, setActiveIndex, onKeyDown, getItemProps, activeDescendant, move };
}
