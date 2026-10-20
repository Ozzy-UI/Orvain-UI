import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { clsx } from 'clsx';
import { moveIndex } from '@orvain/utils';
import { useControllableState } from '../../../../internal/useControllableState';
import {
  CommandMenuContext,
  type CommandMenuContextValue,
  getTabStops,
  getVisibleOptions,
} from './CommandMenuContext';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export type CommandMenuBlockVariant = 'default' | 'results' | 'categorised';

export interface CommandMenuBlockProps {
  variant?: CommandMenuBlockVariant;
  header?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  /** Accessible name of the dialog. */
  label?: string;
  /** Accessible name of the listbox. */
  listLabel?: string;
  /** Controlled open state. Omit (with `defaultOpen`) for uncontrolled. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Escape (with an empty query), running an option, or the hotkey change it. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled search text. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Built-in filtering: options whose title / description / keywords do not
   *  contain the query hide themselves. Set false to filter yourself. */
  filter?: boolean;
  /** Close after an option runs (click or Enter). */
  closeOnSelect?: boolean;
  /** Move focus into the search when the menu opens (and on mount when open).
   *  Focus returns to the previously focused element on close. */
  autoFocus?: boolean;
  /** Ctrl/⌘ + this key toggles the menu from anywhere, e.g. "k". */
  hotkey?: string;
  /** Replaces the list when the query matches nothing. Default: "No results for …". */
  emptyState?: ReactNode | ((query: string) => ReactNode);
}

const variantClass: Record<CommandMenuBlockVariant, string> = {
  default: styles.variantDefault!,
  results: styles.variantResults!,
  categorised: styles.variantCategorised!,
};

export const CommandMenuBlock = ({
  variant = 'default',
  header,
  children,
  footer,
  className,
  label = 'Command menu',
  listLabel = 'Commands',
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  filter = true,
  closeOnSelect = true,
  autoFocus = true,
  hotkey,
  emptyState,
}: CommandMenuBlockProps) => {
  const isResults = variant === 'results' || variant === 'categorised';
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const panelId = `${baseId}-panel`;
  // Selected tab id, reported by the tab bar so the content area can be its tabpanel.
  const [tabsActiveId, setTabsActiveId] = useState<string | null>(null);

  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'CommandMenuBlock open',
  });
  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: onQueryChange,
    name: 'CommandMenuBlock query',
  });

  // ── Active option + visible count, read from the DOM after each render ──
  const [activeId, setActiveId] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const lastQuery = useRef<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (!isResults) return;
    const options = getVisibleOptions(listRef.current);
    setCount(options.length);
    const queryChanged = lastQuery.current !== query;
    lastQuery.current = query;
    setActiveId((prev) =>
      queryChanged || !options.some((o) => o.id === prev) ? (options[0]?.id ?? null) : prev,
    );
  });

  const moveActive = useCallback<CommandMenuContextValue['moveActive']>(
    (to) => {
      const options = getVisibleOptions(listRef.current);
      if (options.length === 0) return;
      const current = options.findIndex((o) => o.id === activeId);
      const el = options[moveIndex(to, current, options.length, () => false, true)]!;
      setActiveId(el.id);
      el.scrollIntoView?.({ block: 'nearest' });
    },
    [activeId],
  );

  const runActive = useCallback(() => {
    const el = activeId ? document.getElementById(activeId) : null;
    if (!el || el.hidden) return false;
    el.click();
    return true;
  }, [activeId]);

  const onItemSelect = useCallback(() => {
    if (closeOnSelect) setOpen(false);
  }, [closeOnSelect, setOpen]);

  // ── Focus on open, restore on close ──
  const prevOpen = useRef<boolean | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const was = prevOpen.current;
    prevOpen.current = open;
    if (open && (was === false || (was === null && autoFocus))) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      const root = rootRef.current;
      const target =
        root?.querySelector<HTMLElement>('input') ?? getTabStops(root)[0] ?? root;
      target?.focus({ preventScroll: true });
    } else if (!open && was) {
      if (query) setQuery('');       // reset the search each time it closes
      const el = returnFocus.current;
      if (el?.isConnected) el.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [open, autoFocus, query, setQuery]);

  // ── Ctrl/⌘ + hotkey toggles ──
  useEffect(() => {
    if (!hotkey) return;
    const onDocKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === hotkey.toLowerCase()) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener('keydown', onDocKeyDown);
    return () => document.removeEventListener('keydown', onDocKeyDown);
  }, [hotkey, open, setOpen]);

  // ── Dialog keys: Escape clears then closes; Tab is trapped ──
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (query) setQuery('');
      else setOpen(false);
      return;
    }
    if (e.key === 'Tab') {
      const stops = getTabStops(rootRef.current);
      if (stops.length === 0) {
        e.preventDefault();
        return;
      }
      const first = stops[0]!;
      const last = stops[stops.length - 1]!;
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !stops.includes(current as HTMLElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !stops.includes(current as HTMLElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const ctx = useMemo<CommandMenuContextValue>(
    () => ({
      query,
      setQuery,
      filter,
      listId: isResults ? listId : undefined,
      activeId: isResults ? activeId : null,
      setActiveId,
      count,
      moveActive,
      runActive,
      onItemSelect,
      panelId,
      tabsActiveId,
      setTabsActiveId,
    }),
    [query, setQuery, filter, isResults, listId, activeId, count, moveActive, runActive, onItemSelect, panelId, tabsActiveId],
  );

  const searching = query.trim() !== '';
  const noResults = isResults && searching && count === 0;
  const status = !isResults || !searching
    ? ''
    : count === 0 ? 'No results'
    : `${count} ${count === 1 ? 'result' : 'results'}`;

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, variantClass[variant], className)}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      hidden={!open}
    >
      {/* Catches the keys bubbling up from the controls inside (Escape, Tab);
          layout-neutral (display: contents). */}
      <div className={styles.keyScope} role="presentation" onKeyDown={onKeyDown}>
        <CommandMenuContext.Provider value={ctx}>
          {header && (
            <div
              className={clsx(
                styles.headerSection,
                variant === 'results' && styles.headerSectionPadded,
                variant === 'categorised' && styles.headerSectionPaddedV,
              )}
            >
              {header}
            </div>
          )}
          <div
            ref={listRef}
            className={clsx(
              styles.contentArea,
              isResults ? styles.contentAreaResults : styles.contentAreaEmpty,
            )}
            {...(isResults
              ? { id: listId, role: 'listbox', 'aria-label': listLabel }
              : tabsActiveId
                ? { id: panelId, role: 'tabpanel', 'aria-labelledby': tabsActiveId }
                : {})}
            hidden={noResults}
          >
            {children}
          </div>
          {noResults && (
            <div className={clsx(styles.contentArea, styles.contentAreaEmpty, styles.noResults)}>
              {typeof emptyState === 'function'
                ? emptyState(query)
                : (emptyState ?? <p className={styles.noResultsText}>No results for “{query.trim()}”</p>)}
            </div>
          )}
          <div role="status" className={styles.srOnly}>
            {status}
          </div>
          {footer}
        </CommandMenuContext.Provider>
      </div>
    </div>
  );
};

CommandMenuBlock.displayName = 'CommandMenuBlock';
