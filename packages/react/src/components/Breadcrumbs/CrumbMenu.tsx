import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { clsx } from 'clsx';
import { EmptyState } from '../blocks/state/EmptyState';
import { enNavigationBreadcrumbs, focusQuietly } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { Menu } from '../Menu';
import { SearchField } from '../SearchField';
import { Text } from '../Text';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** The pill the menu opens under: the crumb's group (`data-crumb-group`), else the trigger itself.
 *  Its own rect, so the menu sits 4px under the pill on one line and when the trail wraps. */
function menuAnchor(trigger: HTMLElement | null): HTMLElement | null {
  return trigger?.closest<HTMLElement>('[data-crumb-group]') ?? trigger;
}

/** One row of a crumb's menu: a page to go to. */
export interface CrumbMenuRow {
  label: string;
  href?: string;
  /** Picked (instead of, or before, following `href`). */
  onSelect?: () => void;
  /** What leads the row: an avatar, a file icon, a page glyph… */
  leading?: ReactNode;
  /** A second muted line under the label. */
  secondLine?: string;
  /** The current choice (single selection). Giving `checked` on any row makes the menu a
   *  choice menu: every row is a `menuitemradio` with a trailing check on the picked one. */
  checked?: boolean;
  /** Tree depth: indents the row by this many levels (the Folded tree's rows). */
  indent?: number;
}

/** What the menu button gets: spread it on the element that opens the menu. */
export interface CrumbMenuTrigger {
  ref: RefObject<HTMLButtonElement & HTMLAnchorElement & HTMLSpanElement>;
  open: boolean;
  props: {
    'aria-haspopup': 'menu';
    'aria-expanded': boolean;
    'aria-controls': string | undefined;
    onClick: () => void;
    onKeyDown: (e: ReactKeyboardEvent<HTMLElement>) => void;
  };
}

export interface CrumbMenuProps {
  rows: readonly CrumbMenuRow[];
  /** The menu's accessible name. */
  label: string;
  /** A group heading above the rows, in normal case (not uppercase). */
  heading?: string;
  /** A search field on top that filters the rows by label. Default off. */
  search?: boolean;
  /** The search field's placeholder and accessible name. Default: the localized "Search". */
  searchLabel?: string;
  /** The line shown when the search matches no row. Default: the localized "No results". */
  emptyLabel?: string;
  /** A fixed card width: a number is px, a string any CSS length. Unset hugs the rows. */
  width?: number | string;
  children: (trigger: CrumbMenuTrigger) => ReactNode;
}

/**
 * A crumb's menu (WAI-ARIA APG menu button): Enter, Space or the down arrow open it on
 * the first row; the arrows move and wrap, Home and End jump, letters type ahead, Escape
 * closes and returns to the button, Tab closes. The card is Menu; the rows are DropdownMenuItem links.
 */
export function CrumbMenu({
  rows: allRows,
  label,
  heading,
  search = false,
  searchLabel,
  emptyLabel,
  width,
  children,
}: CrumbMenuProps) {
  const t = useMessages(enNavigationBreadcrumbs);
  const searchText = searchLabel ?? t('navigation.breadcrumbs.search');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  // The same wording as every searchable menu: "No results for “…”".
  const emptyText = emptyLabel ?? (needle ? t('navigation.breadcrumbs.noResultsFor', { query: query.trim() }) : t('navigation.breadcrumbs.noResults'));
  const rows = needle ? allRows.filter((r) => r.label.toLowerCase().includes(needle)) : allRows;
  const choice = allRows.some((r) => r.checked !== undefined);
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement & HTMLAnchorElement & HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { present } = usePresence(open, menuRef);
  // 4px under the crumb's pill, start-aligned.
  useFloating({
    open: present,
    anchor: () => menuAnchor(triggerRef.current),
    floating: menuRef,
    offset: 4,
  });
  const focusTrigger = useRef(false);
  const nav = useListNavigation({ count: rows.length, getLabel: (i) => rows[i]?.label ?? '' });

  const close = (returnFocus: boolean) => {
    focusTrigger.current = returnFocus;
    setQuery('');
    setOpen(false);
  };

  useEffect(() => {
    // Opening lands on the first row; its onFocus makes it the active one.
    if (open) {
      const first = search
        ? menuRef.current?.querySelector<HTMLElement>('input')
        : menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]');
      focusQuietly(first);
      return;
    }
    if (focusTrigger.current) {
      focusTrigger.current = false;
      triggerRef.current?.focus();
    }
  }, [open, search]);

  useDismiss({
    open,
    ignore: [menuRef, triggerRef],
    onDismiss: (reason) => close(reason === 'escape'),
  });

  const onRowKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (nav.onKeyDown(e)) return;
    if (e.key === 'Tab') close(false);
  };

  const trigger: CrumbMenuTrigger = {
    ref: triggerRef,
    open,
    props: {
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': open ? menuId : undefined,
      onClick: () => (open ? close(false) : setOpen(true)),
      onKeyDown: (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setOpen(true);
        }
      },
    },
  };

  return (
    <>
      {children(trigger)}
      {present && (
        <Menu
          ref={menuRef}
          id={menuId}
          aria-label={label}
          {...(width != null ? { width } : {})}
          className={clsx(floatingClass, styles.menu)}
        >
          {search && (
            <div className={styles.menuSearch}>
              <SearchField
                size={40}
                hideActionButton
                placeholder={searchText}
                aria-label={searchText}
                value={query}
                onValueChange={setQuery}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && rows.length > 0) {
                    e.preventDefault();
                    focusQuietly(menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]'));
                  } else if (e.key === 'Tab') close(false);
                }}
              />
            </div>
          )}
          {heading != null && (
            <div className={styles.menuHeading}>
              <Text size={12} weight="semiBold" tone="muted" leading={16}>
                {heading}
              </Text>
            </div>
          )}
          {rows.map((row, i) => (
            <DropdownMenuItem
              key={`${row.href ?? ''}${row.label}`}
              label={row.label}
              {...(row.href != null ? { href: row.href } : {})}
              rowSize={choice || row.secondLine != null ? 44 : 36}
              showLeading={row.leading != null}
              showCheckbox={false}
              {...(row.leading != null ? { leading: row.leading } : {})}
              {...(row.secondLine != null ? { secondLine: row.secondLine } : {})}
              {...(choice ? { selection: 'single' as const, checked: !!row.checked } : {})}
              {...(row.indent ? { style: { '--crumb-indent': row.indent } as CSSProperties, className: styles.menuIndent } : {})}
              {...nav.getItemProps(i)}
              onKeyDown={onRowKeyDown}
              onClick={() => {
                row.onSelect?.();
                close(true);
              }}
            />
          ))}
          {rows.length === 0 && (
            <EmptyState compact title={emptyText} />
          )}
        </Menu>
      )}
    </>
  );
}
