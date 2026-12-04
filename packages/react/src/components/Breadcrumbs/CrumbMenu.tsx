import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { clsx } from 'clsx';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { Menu } from '../Menu';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** One row of a crumb's menu: a page to go to. */
export interface CrumbMenuRow {
  label: string;
  href?: string;
  /** Picked (instead of, or before, following `href`). */
  onSelect?: () => void;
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

interface CrumbMenuProps {
  rows: readonly CrumbMenuRow[];
  /** The menu's accessible name. */
  label: string;
  children: (trigger: CrumbMenuTrigger) => ReactNode;
}

/**
 * A crumb's menu (WAI-ARIA APG menu button): Enter, Space or the down arrow open it on
 * the first row; the arrows move and wrap, Home and End jump, letters type ahead, Escape
 * closes and returns to the button, Tab closes. The card is Menu; the rows are DropdownMenuItem links.
 */
export function CrumbMenu({ rows, label, children }: CrumbMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement & HTMLAnchorElement & HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { present } = usePresence(open, menuRef);
  // 4px under the crumb, start-aligned.
  useFloating({
    open: present,
    anchor: () => menuRef.current?.parentElement ?? null,
    floating: menuRef,
    offset: 4,
  });
  const focusTrigger = useRef(false);
  const nav = useListNavigation({ count: rows.length, getLabel: (i) => rows[i]?.label ?? '' });

  const close = (returnFocus: boolean) => {
    focusTrigger.current = returnFocus;
    setOpen(false);
  };

  useEffect(() => {
    // Opening lands on the first row; its onFocus makes it the active one.
    if (open) {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
      return;
    }
    if (focusTrigger.current) {
      focusTrigger.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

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
        <Menu ref={menuRef} id={menuId} aria-label={label} className={clsx(floatingClass, styles.menu)}>
          {rows.map((row, i) => (
            <DropdownMenuItem
              key={`${row.href ?? ''}${row.label}`}
              label={row.label}
              {...(row.href != null ? { href: row.href } : {})}
              rowSize={36}
              showLeading={false}
              showCheckbox={false}
              {...nav.getItemProps(i)}
              onKeyDown={onRowKeyDown}
              onClick={() => {
                row.onSelect?.();
                close(true);
              }}
            />
          ))}
        </Menu>
      )}
    </>
  );
}
