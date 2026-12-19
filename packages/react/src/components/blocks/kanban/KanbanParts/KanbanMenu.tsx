import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { focusMenuItem, focusQuietly, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { Menu, MenuSeparator } from '../../../Menu';
import { useDismiss } from '../../../../internal/useDismiss';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useIsClient } from '../../../../internal/useIsClient';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

export interface KanbanMenuItem {
  key: string;
  /** `separator` splits two groups of rows with the Menu's group gap (no rule). Default `item`. */
  kind?: 'item' | 'separator' | undefined;
  label?: string | undefined;
  /** Second line (two-line row). */
  description?: string | undefined;
  /** In front of the label: an icon or a face (Kanban Face 24). */
  leading?: ReactNode | undefined;
  /** After the label: a value, a count or any small node. */
  trailing?: ReactNode | undefined;
  /** A row that toggles and keeps the menu open (filters, assignees): the selected tick shows when `checked`. */
  checkbox?: boolean | undefined;
  checked?: boolean | undefined;
  /** One choice of a set: the selected tick shows on the chosen row. */
  selected?: boolean | undefined;
  /** Return false to keep focus where the action put it (instead of the trigger). */
  onSelect?: (() => void | false) | undefined;
}

export interface KanbanMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The button that opens the menu. */
  trigger: ReactNode;
  /** The menu's name for screen readers. */
  label: string;
  /** A normal-case heading at the top of the menu. */
  heading?: string | undefined;
  items: KanbanMenuItem[];
  /** Which edge of the button the menu lines up with. Default `start`. */
  align?: 'start' | 'end' | undefined;
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * KanbanMenu: the board's menus. The shared Menu card (padding 8, radius 24, a hairline and the one
 * floating shadow) with DropdownMenuItem rows, placed under its button by `useFloating` (it flips
 * and shifts at the edges). APG menu keys: Arrow keys, Home/End and typeahead move, Enter/Space pick,
 * Escape or Tab close. Groups are split by the Menu's group gap.
 */
export function KanbanMenu({ open, onOpenChange, trigger, label, heading, items, align = 'start' }: KanbanMenuProps) {
  const client = useIsClient();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const wasOpen = useRef(false);
  const triggerEl = () => wrapRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? null;
  const focusTrigger = () => triggerEl()?.focus();

  useFloating({ open: client && open, anchor: triggerEl, floating: menuRef, side: 'bottom', align, offset: 6, flip: true, shift: true });
  useDismiss({
    open,
    ignore: [wrapRef, menuRef],
    onDismiss: (reason) => {
      onOpenChange(false);
      if (reason === 'escape') focusTrigger();
    },
  });

  // The trigger says it opens a menu and whether it is open.
  useIsomorphicLayoutEffect(() => {
    const el = triggerEl();
    if (!el) return;
    el.setAttribute('aria-haspopup', 'menu');
    el.setAttribute('aria-expanded', String(open));
  });

  // Roving focus; focus enters the menu when it was opened from its button.
  useIsomorphicLayoutEffect(() => {
    const menu = menuRef.current;
    if (!open || !menu) {
      wasOpen.current = false;
      return;
    }
    const stop = setMenuRovingItem(menu);
    if (!wasOpen.current && wrapRef.current?.contains(document.activeElement)) focusQuietly(stop, { preventScroll: true });
    wasOpen.current = true;
  });

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Tab') {
      onOpenChange(false);
      return;
    }
    if (menuRef.current) handleMenuKeydown(e.nativeEvent, menuRef.current);
  };
  const onTriggerKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    // a card's own arrows move between cards
    if ((e.target as HTMLElement).closest('[data-tb-card]') === e.target) return;
    e.preventDefault();
    e.stopPropagation();
    if (!open) onOpenChange(true);
    else if (menuRef.current) focusMenuItem(menuRef.current, e.key === 'ArrowDown' ? 'first' : 'last');
  };

  const menu =
    client && open ? (
      <Menu ref={menuRef} aria-label={label} tabIndex={-1} className={clsx(floatingClass, styles.menu)} onKeyDown={onKeyDown}>
        {heading && (
          <div role="presentation" className={styles.menuHeading} aria-hidden="true">
            {heading}
          </div>
        )}
        {items.map((item) => {
          if (item.kind === 'separator') return <MenuSeparator key={item.key} />;
          const choice = item.checkbox ? 'multiple' : item.selected !== undefined ? 'single' : undefined;
          return (
            <DropdownMenuItem
              key={item.key}
              label={item.label}
              rowSize={44}
              {...(item.description ? { secondLine: item.description } : {})}
              {...(choice ? { selection: choice, checked: choice === 'multiple' ? !!item.checked : !!item.selected } : { showCheckbox: false })}
              showLeading={item.leading != null}
              leading={item.leading}
              showSubLabel={false}
              showTitleBadge={false}
              {...(item.trailing != null ? { trailing: item.trailing } : {})}
              onClick={() => {
                const keep = item.onSelect?.();
                if (item.checkbox) return;
                onOpenChange(false);
                if (keep !== false) focusTrigger();
              }}
            />
          );
        })}
      </Menu>
    ) : null;

  return (
    <>
      {/* the span only catches the arrow keys bubbling up from the button inside it */}
      <span ref={wrapRef} role="presentation" className={styles.menuWrap} onKeyDown={onTriggerKeyDown}>
        {trigger}
      </span>
      {menu ? createPortal(menu, document.body) : null}
    </>
  );
}
