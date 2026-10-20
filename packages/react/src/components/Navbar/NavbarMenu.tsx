import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { FlatTertiaryButton } from '../FlatTertiaryButton';
import { useDismiss } from '../../internal/useDismiss';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/Navbar/Navbar.module.css';


/** One row of a Navbar menu: a link (`href`) or an action (`onSelect`). */
export interface NavbarMenuItem {
  label: string;
  href?: string;
  onSelect?: () => void;
}

/** Props the menu hands to its trigger (spread them onto a `<button>`). */
export interface NavbarMenuTriggerProps {
  id: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
}

export interface NavbarMenuProps {
  items: NavbarMenuItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Renders the menu button. */
  trigger: (props: NavbarMenuTriggerProps) => ReactNode;
  /** Wrapper element + class (an `<li>` in the menus row, a `<div>` for the account). */
  as?: 'li' | 'div';
  className?: string;
  /** Edge of the button the panel lines up with. Defaults to `start`. */
  align?: 'start' | 'end';
}

/**
 * WAI-ARIA APG menu button: Enter / Space / ArrowDown open on the first item,
 * ArrowUp on the last; ArrowUp / ArrowDown / Home / End move inside the menu;
 * Escape closes and returns focus to the button; Tab or a click outside closes.
 */
export function NavbarMenu({
  items,
  open,
  onOpenChange,
  trigger,
  as: Tag = 'li',
  className,
  align = 'start',
}: NavbarMenuProps) {
  const uid = useId();
  const triggerId = `${uid}-trigger`;
  const menuId = `${uid}-menu`;
  const rootRef = useRef<HTMLElement | null>(null);
  const focusOnOpen = useRef<'first' | 'last'>('first');
  const panelRef = useRef<HTMLUListElement | null>(null);
  // 8px under the button, in the top layer.
  useFloating({ open, anchor: rootRef, floating: panelRef, offset: 8, align });

  const nav = useListNavigation({ count: items.length, getLabel: (i) => items[i]?.label ?? '' });
  const focusTrigger = () => rootRef.current?.querySelector<HTMLElement>(`[id="${triggerId}"]`)?.focus();

  useEffect(() => {
    if (!open) return;
    // The landing item's onFocus makes it the active one.
    const list = rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [];
    (focusOnOpen.current === 'last' ? list[list.length - 1] : list[0])?.focus();
  }, [open]);

  // Escape returns focus to the button when it was inside the menu button; a
  // press outside leaves it where the user put it.
  useDismiss({
    open,
    ignore: [rootRef],
    onDismiss: (reason) => {
      const refocus = reason === 'escape' && !!rootRef.current?.contains(document.activeElement);
      onOpenChange(false);
      if (refocus) focusTrigger();
    },
  });

  const openAt = (where: 'first' | 'last') => {
    focusOnOpen.current = where;
    onOpenChange(true);
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openAt(e.key === 'ArrowUp' ? 'last' : 'first');
    }
  };

  // On each item (not the menu): focus always sits on an item (roving tabindex).
  const onMenuKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (nav.onKeyDown(e)) return;
    if (e.key === 'Tab') onOpenChange(false);
  };

  const select = (item: NavbarMenuItem) => {
    item.onSelect?.();
    onOpenChange(false);
    if (!item.href) focusTrigger();
  };

  return (
    <Tag ref={rootRef as never} className={clsx(styles.menuRoot, className)}>
      {trigger({
        id: triggerId,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': open ? menuId : undefined,
        onClick: () => (open ? onOpenChange(false) : openAt('first')),
        onKeyDown: onTriggerKeyDown,
      })}
      {open && (
        <ul
          ref={panelRef}
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          className={clsx(floatingClass, styles.panel)}
        >
          {items.map((item, i) => (
            <li key={item.label} role="none">
              {item.href ? (
                <FlatTertiaryButton
                  as="a"
                  href={item.href}
                  size="sm"
                  role="menuitem"
                  {...nav.getItemProps(i)}
                  label={item.label}
                  leftIcon={false}
                  rightIcon={false}
                  className={styles.menuItem}
                  onKeyDown={onMenuKeyDown}
                  onClick={() => select(item)}
                />
              ) : (
                <FlatTertiaryButton
                  size="sm"
                  role="menuitem"
                  {...nav.getItemProps(i)}
                  label={item.label}
                  leftIcon={false}
                  rightIcon={false}
                  className={styles.menuItem}
                  onKeyDown={onMenuKeyDown}
                  onClick={() => select(item)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </Tag>
  );
}
