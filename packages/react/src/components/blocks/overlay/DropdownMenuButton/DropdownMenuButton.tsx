import { clsx } from 'clsx';
import { forwardRef, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { focusMenuItem, handleMenuKeydown, MENU_ITEM_SELECTOR, setMenuRovingItem } from '@orvain/utils';
import { iconCheckStraight } from '@orvain/icons';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { IconBase } from '../../../Icon/IconBase';
import { Popover, type PopoverPlacement, type PopoverProps } from '../Popover';
import { useControllableState } from '../../../../internal/useControllableState';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/DropdownMenuButton/DropdownMenuButton.module.css';

export interface DropdownMenuOption {
  key: string;
  /** Render arbitrary content (use for separators / headings via `kind`). */
  label?: ReactNode;
  /** Leading icon. */
  icon?: ReactNode;
  /** Second line under the label (the Dropdown Items "Description" style). */
  description?: ReactNode;
  /** Makes the item one choice of a set: it becomes a `menuitemradio` with
   *  `aria-checked`, and the chosen one (true) shows a check mark where
   *  `trailing` would go. Leave unset for a plain `menuitem`. */
  checked?: boolean;
  /** Trailing slot — kbd shortcut, badge, etc. Wins over the check mark. */
  trailing?: ReactNode;
  onSelect?: () => void;
  href?: string;
  disabled?: boolean;
  /** 'item' (default) | 'separator' | 'heading'. */
  kind?: 'item' | 'separator' | 'heading';
  /** Visual intent — use 'danger' for destructive actions. */
  intent?: 'default' | 'danger';
}

export interface DropdownMenuButtonProps {
  /** The trigger element (e.g. a `<Button>`). The menu opens on click. */
  trigger: ReactNode;
  items: DropdownMenuOption[];
  /** Controlled open. If omitted, the component manages its own state. */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: PopoverPlacement;
  /** Overrides forwarded to the inner `<Popover>`.
   *  @example <DropdownMenuButton popoverProps={{ placement: 'top', open: true }} /> */
  popoverProps?: Partial<PopoverProps>;
}

/** The mark on the chosen `checked` item (Figma "Icons/check"). */
const CheckMark = <IconBase icon={iconCheckStraight} size={16} strokeWidth={2} />;

export const DropdownMenuButton = forwardRef<HTMLDivElement, DropdownMenuButtonProps>(
  ({ trigger, items, open: openProp, defaultOpen = false, onOpenChange, popoverProps, placement = 'bottom' }, ref) => {
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: 'DropdownMenuButton open',
    });

    // WAI-ARIA APG menu button: ArrowDown / ArrowUp on the trigger open on the
    // first / last item (click, Enter and Space open on the first through the
    // Popover's initial focus); arrows, Home / End and typeahead move inside
    // the menu; choosing an item closes it and returns focus to the trigger.
    const triggerWrapRef = useRef<HTMLSpanElement>(null);
    const menuRef = useRef<HTMLUListElement>(null);
    const pendingFocus = useRef<'first' | 'last' | null>(null);
    const focusTrigger = () =>
      triggerWrapRef.current
        ?.querySelector<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])')
        ?.focus();

    useIsomorphicLayoutEffect(() => {
      if (!open || !menuRef.current) return;
      setMenuRovingItem(menuRef.current);
      if (pendingFocus.current) {
        focusMenuItem(menuRef.current, pendingFocus.current);
        pendingFocus.current = null;
      }
    });

    const onTriggerKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const focus = e.key === 'ArrowDown' ? 'first' : 'last';
      if (open && menuRef.current) focusMenuItem(menuRef.current, focus);
      else {
        pendingFocus.current = focus;
        setOpen(true);
      }
    };

    // Tab leaves the menu like any other control (focus moving out closes it);
    // Shift+Tab closes it back onto the trigger, the tab stop before it.
    const onMenuKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
      if (e.key === 'Tab' && e.shiftKey) {
        e.preventDefault();
        setOpen(false);
        focusTrigger();
        return;
      }
      if (menuRef.current) handleMenuKeydown(e.nativeEvent, menuRef.current);
    };

    const select = (item: DropdownMenuOption) => {
      item.onSelect?.();
      setOpen(false);
      focusTrigger();
    };

    const triggerWithHandler = (
      // Catches the trigger's own click and arrow keys as they bubble up: the
      // wrapper has no role of its own (the trigger inside is the button).
      <span
        ref={triggerWrapRef}
        role="presentation"
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKeyDown}
        className={styles.triggerWrap}
      >
        {trigger}
      </span>
    );

    return (
      <Popover
        ref={ref}
        open={open}
        onOpenChange={() => setOpen(false)}
        trigger={triggerWithHandler}
        placement={placement}
        arrow={false}
        haspopup="menu"
        initialFocus={MENU_ITEM_SELECTOR}
        {...popoverProps}
        className={clsx(styles.panel, popoverProps?.className)}
      >
        <ul ref={menuRef} role="menu" tabIndex={-1} className={styles.list} onKeyDown={onMenuKeyDown}>
          {items.map((item) => {
            if (item.kind === 'separator') return <li key={item.key} className={styles.separator} role="separator" />;
            if (item.kind === 'heading') return <li key={item.key} className={styles.heading}>{item.label}</li>;
            const trailing = item.trailing ?? (item.checked ? CheckMark : null);
            return (
              <li key={item.key} role="none">
                <DropdownMenuItem
                  label={item.label}
                  {...(item.href ? { href: item.href } : {})}
                  disabled={item.disabled ?? false}
                  {...(item.intent === 'danger' ? { application: 'error' as const } : {})}
                  {...(item.description != null
                    ? { variant: 'description' as const, description: item.description, showTitleBadge: false }
                    : {})}
                  {...(item.checked !== undefined ? { role: 'menuitemradio', 'aria-checked': item.checked } : {})}
                  showLeading={item.icon != null}
                  leading={item.icon}
                  showSubLabel={false}
                  showCheckbox={false}
                  showArrow={trailing != null}
                  swapArrow={trailing}
                  onClick={(e) => {
                    if (item.disabled) {
                      e.preventDefault();
                      return;
                    }
                    select(item);
                  }}
                />
              </li>
            );
          })}
        </ul>
      </Popover>
    );
  },
);
DropdownMenuButton.displayName = 'DropdownMenuButton';
