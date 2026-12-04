import { useCallback, type KeyboardEvent, type RefObject } from 'react';
import { keyToMove, moveIndex, type ListOrientation } from '@orvain/utils';

/** The toolbar's own controls: an open menu's items keep their own keyboard model. */
export const TOOLBAR_CONTROLS = 'button:not([role^="menuitem"])';

export interface UseToolbarRovingOptions {
  /** Arrow keys that move: Left/Right (default) or Up/Down. Home/End always jump. */
  orientation?: Exclude<ListOrientation, 'both'>;
  /** The controls, matched inside the root in DOM order. */
  selector?: string;
}

export interface ToolbarRoving {
  /** Single tab stop: the first control is tabbable, the rest take `tabIndex=-1`. */
  reset: (root?: HTMLElement | null) => void;
  /** Root key handler: arrows move focus (wrapping), Home/End jump to the ends. */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  /** Moves focus (and the tab stop) to the first or last control. */
  focusEdge: (edge: 'first' | 'last') => void;
}

/**
 * WAI-ARIA APG toolbar keyboard model over controls read from the DOM (they
 * render inside FlatButton / EditorIconButton / DropdownMenuButton triggers, so
 * no item props are spread): one tab stop, arrows move it and focus, Home/End
 * jump to the ends. The key → index maths is the shared `keyToMove` /
 * `moveIndex` from `@orvain/utils`. Used by EditorToolbar, AiMessageActions
 * and AiSelectionToolbar.
 */
export function useToolbarRoving(
  rootRef: RefObject<HTMLElement | null>,
  { orientation = 'horizontal', selector = TOOLBAR_CONTROLS }: UseToolbarRovingOptions = {},
): ToolbarRoving {
  const controls = useCallback(
    (root: HTMLElement | null | undefined = rootRef.current) =>
      Array.from(root?.querySelectorAll<HTMLElement>(selector) ?? []),
    [rootRef, selector],
  );

  const moveTo = useCallback(
    (list: HTMLElement[], next: number) => {
      list.forEach((el, i) => {
        el.tabIndex = i === next ? 0 : -1;
      });
      list[next]?.focus();
    },
    [],
  );

  const reset = useCallback(
    (root?: HTMLElement | null) => {
      controls(root ?? rootRef.current).forEach((el, i) => {
        el.tabIndex = i === 0 ? 0 : -1;
      });
    },
    [controls, rootRef],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const to = keyToMove(event.key, orientation);
      if (!to) return;
      const list = controls();
      const current = list.findIndex((el) => el === document.activeElement);
      if (current === -1) return;
      event.preventDefault();
      moveTo(list, moveIndex(to, current, list.length, () => false, true));
    },
    [controls, moveTo, orientation],
  );

  const focusEdge = useCallback(
    (edge: 'first' | 'last') => {
      const list = controls();
      moveTo(list, edge === 'first' ? 0 : list.length - 1);
    },
    [controls, moveTo],
  );

  return { reset, onKeyDown, focusEdge };
}
