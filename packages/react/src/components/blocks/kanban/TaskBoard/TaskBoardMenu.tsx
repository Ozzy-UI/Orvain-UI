import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { focusMenuItem, handleMenuKeydown, MENU_ITEM_SELECTOR, setMenuRovingItem } from '@orvain/utils';
import { iconCheckStraight } from '@orvain/icons';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { IconBase } from '../../../Icon/IconBase';
import { Popover } from '../../overlay/Popover';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/kanban/TaskBoard/TaskBoard.module.css';

export interface TaskBoardMenuItem {
  key: string;
  kind?: 'item' | 'separator';
  label?: string;
  /** Second line (two-line item). */
  description?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** A checkbox item (filters, assignees): toggles and keeps the menu open. */
  checkbox?: boolean;
  checked?: boolean;
  /** One choice of a set: a check mark at the end. */
  selected?: boolean;
  /** Return false to keep focus where the action put it (instead of the trigger). */
  onSelect?: () => void | false;
}

export interface TaskBoardMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  label: string;
  /** Overline at the top of the menu. */
  heading?: string;
  items: TaskBoardMenuItem[];
  align?: 'start' | 'end';
}

const Check = <IconBase icon={iconCheckStraight} size={14} strokeWidth={2} />;

/** The board's menus: Popover + DropdownMenuItem rows, APG menu keys. */
export function TaskBoardMenu({ open, onOpenChange, trigger, label, heading, items, align = 'start' }: TaskBoardMenuProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const focusTrigger = () => wrapRef.current?.querySelector<HTMLElement>('button')?.focus();

  useIsomorphicLayoutEffect(() => {
    if (open && menuRef.current) setMenuRovingItem(menuRef.current);
  });

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'Tab') {
      onOpenChange(false);
      return;
    }
    if (menuRef.current) handleMenuKeydown(e.nativeEvent, menuRef.current);
  };
  const onTriggerKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if ((e.target as HTMLElement).closest('[data-tb-card]') === e.target) return;
    e.preventDefault();
    e.stopPropagation();
    if (!open) onOpenChange(true);
    else if (menuRef.current) focusMenuItem(menuRef.current, e.key === 'ArrowDown' ? 'first' : 'last');
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => onOpenChange(next)}
      trigger={
        <span ref={wrapRef} role="presentation" onKeyDown={onTriggerKeyDown} style={{ display: 'contents' }}>
          {trigger}
        </span>
      }
      placement="bottom"
      align={align}
      offset={6}
      arrow={false}
      haspopup="menu"
      initialFocus={MENU_ITEM_SELECTOR}
    >
      <ul ref={menuRef} role="menu" aria-label={label} tabIndex={-1} className={styles.menu} onKeyDown={onKeyDown}>
        {heading && (
          <li role="presentation" className={styles.menuHeading} aria-hidden="true">
            {heading}
          </li>
        )}
        {items.map((item) =>
          item.kind === 'separator' ? (
            <li key={item.key} role="separator" className={styles.menuSeparator} />
          ) : (
            <li key={item.key} role="none">
              <DropdownMenuItem
                label={item.label}
                {...(item.description ? { variant: 'description' as const, description: item.description } : {})}
                spacing="sm"
                showLeading={item.leading != null}
                leading={item.leading}
                showSubLabel={false}
                showTitleBadge={false}
                showCheckbox={!!item.checkbox}
                checked={!!item.checked}
                {...(!item.checkbox && item.selected !== undefined ? { role: 'menuitemradio', 'aria-checked': item.selected } : {})}
                showArrow={item.trailing != null || !!item.selected}
                swapArrow={item.trailing ?? (item.selected ? Check : null)}
                onClick={() => {
                  const keep = item.onSelect?.();
                  if (item.checkbox) return;
                  onOpenChange(false);
                  if (keep !== false) focusTrigger();
                }}
              />
            </li>
          ),
        )}
      </ul>
    </Popover>
  );
}
