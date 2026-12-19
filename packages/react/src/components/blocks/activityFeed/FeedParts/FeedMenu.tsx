import { useId, useRef, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import { iconMoreHorizontal, type IconSource } from '@orvain/icons';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { Menu } from '../../../Menu';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useControllableState } from '../../../../internal/useControllableState';
import { useDismiss } from '../../../../internal/useDismiss';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { usePresence } from '../../../../internal/usePresence';
import { FeedTip } from './FeedTip';
import menu from '@orvain/styles/components/Dropdown/Dropdown.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** One row of a FeedMenu. */
export interface FeedMenuItem {
  key: string;
  label: string;
  icon?: IconSource | undefined;
  /** Text at the row's end (the time a snooze lands on). */
  meta?: ReactNode;
  disabled?: boolean | undefined;
  /** A choice row: `true` for the picked one, `false` for the others (a radio row with a trailing check). */
  checked?: boolean | undefined;
  /** A second line under the label (a choice row's hint). */
  sub?: ReactNode;
  onSelect: () => void;
}

/** What `trigger` receives: spread it on the button (a Tag, a Flat Button) so the menu can open, close and return focus to it. */
export interface FeedMenuTriggerProps {
  ref: Ref<HTMLButtonElement>;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
}

export interface FeedMenuProps {
  /** The trigger's name and tooltip ("Snooze"), and the menu's name. */
  label: string;
  items: readonly FeedMenuItem[];
  /** The trigger's glyph. Default the three dots. */
  icon?: IconSource | undefined;
  /** A keycap in the trigger's tooltip ("H"). */
  shortcut?: string | undefined;
  /** Which edge of the trigger the menu lines up with. Default `end`. */
  align?: 'start' | 'end' | undefined;
  /** Names the trigger for the feed's key handling (`data-act`). */
  act?: string | undefined;
  /** The trigger takes Tab (a menu outside a row's arrow-key set). Default off. */
  tabbable?: boolean | undefined;
  /** Controlled open state. */
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** A row was chosen, with its key (after the row's own `onSelect`); the Vue `select` event. */
  onSelect?: ((key: string) => void) | undefined;
  /** Your own button in place of the round Icon Button (a status Tag): no tooltip, and the trigger is a normal tab stop. */
  trigger?: ((props: FeedMenuTriggerProps) => ReactNode) | undefined;
  className?: string | undefined;
}

/**
 * FeedMenu: a round 28 Icon Button that opens the library menu (Dropdown's panel: floating through `useFloating`,
 * so no card edge cuts it, with DropdownMenuItem rows 44 high and the APG menu keys). Replaces the feed's local pop menus
 * (snooze, more, status, merge). Opening reports `onOpenChange`, so a row can keep its actions shown while it is open. Internal to the activity feed and notification blocks.
 */
export function FeedMenu({ label, items, icon = iconMoreHorizontal, shortcut, align = 'end', act, tabbable = false, open, onOpenChange, onSelect, trigger, className }: FeedMenuProps) {
  const id = useId();
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: false, onChange: onOpenChange, name: 'FeedMenu open' });
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const pendingFocus = useRef<'first' | 'last' | null>(null);
  const { present } = usePresence(isOpen, menuRef);
  useFloating({ open: present, anchor: rootRef, floating: menuRef, side: 'bottom', align, offset: 8 });

  const close = () => setOpen(false);
  const openWith = (focus: 'first' | 'last') => {
    if (isOpen && menuRef.current) {
      focusMenuItem(menuRef.current, focus);
      return;
    }
    pendingFocus.current = focus;
    setOpen(true);
  };
  useIsomorphicLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return;
    setMenuRovingItem(menuRef.current);
    if (pendingFocus.current) {
      focusMenuItem(menuRef.current, pendingFocus.current);
      pendingFocus.current = null;
    }
  });
  useDismiss({
    open: isOpen,
    ignore: [rootRef],
    onDismiss: (reason) => {
      const hadFocus = rootRef.current?.contains(document.activeElement) ?? false;
      close();
      if (reason === 'escape' && hadFocus) triggerRef.current?.focus();
    },
  });
  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openWith('first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openWith('last');
    }
  };
  const onTriggerClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isOpen) close();
    else openWith('first');
  };
  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!menuRef.current) return;
    if (handleMenuKeydown(e.nativeEvent, menuRef.current)) return;
    if (e.key === 'Tab') close();
  };

  return (
    <span ref={rootRef} className={clsx(styles.menuAnchor, className)} data-open={isOpen || undefined}>
      {trigger ? (
        trigger({ ref: triggerRef, onClick: onTriggerClick, onKeyDown: onTriggerKeyDown, 'aria-haspopup': 'menu', 'aria-expanded': isOpen, 'aria-controls': isOpen ? `${id}-menu` : undefined })
      ) : (
        <FeedTip label={label} {...(shortcut ? { shortcut } : {})}>
          <IconButton
            ref={triggerRef}
            size={28}
            shape="round"
            icon={icon}
            tabIndex={tabbable ? 0 : -1}
            data-act={act}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={isOpen ? `${id}-menu` : undefined}
            aria-label={label}
            onClick={onTriggerClick}
            onKeyDown={onTriggerKeyDown}
          />
        </FeedTip>
      )}
      {present && (
        <Menu
          ref={menuRef}
          id={`${id}-menu`}
          tabIndex={-1}
          aria-label={label}
          className={clsx(floatingClass, menu.menu, menu.menuQuiet)}
          onKeyDown={onMenuKeyDown}
          onClick={(e) => {
            e.stopPropagation();
            if ((e.target as HTMLElement).closest('button')) {
              close();
              triggerRef.current?.focus();
            }
          }}
        >
          {items.map((it) => (
            <DropdownMenuItem
              key={it.key}
              rowSize={44}
              label={it.label}
              {...(it.checked !== undefined ? { selection: 'single' as const, checked: it.checked } : { showCheckbox: false })}
              {...(it.sub != null ? { secondLine: it.sub } : { showSubLabel: false })}
              disabled={it.disabled === true}
              {...(it.icon ? { leading: <IconBase icon={it.icon} size={18} strokeWidth={1.6} /> } : { showLeading: false })}
              {...(it.meta != null ? { trailing: it.meta } : {})}
              onClick={() => { it.onSelect(); onSelect?.(it.key); }}
            />
          ))}
        </Menu>
      )}
    </span>
  );
}
