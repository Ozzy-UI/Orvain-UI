import { useCallback, useId, useRef, type KeyboardEvent } from 'react';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem, type PlaceFloatingOptions } from '@orvain/utils';
import { usePresence } from '../../../../internal/usePresence';
import { useFloating } from '../../../../internal/useFloating';
import { useControllableState } from '../../../../internal/useControllableState';
import { useDismiss } from '../../../../internal/useDismiss';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';

export interface UseMenuButtonOptions {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Where the menu opens from the root (side, alignment, gap). Default: below, start-aligned. */
  placement?: PlaceFloatingOptions | undefined;
}

/**
 * WAI-ARIA APG menu button, shared by ProfileMenu / V3: Enter, Space and
 * ArrowDown open on the first item, ArrowUp on the last; Escape or choosing
 * an item closes and returns focus to the trigger; Tab or a press outside
 * closes without moving focus. The open menu sits in the top layer and flips
 * to the other side of the trigger or shifts to stay inside the viewport.
 * Give the menu element `floatingClass`.
 */
export function useMenuButton({ open, defaultOpen = false, onOpenChange, placement }: UseMenuButtonOptions) {
  const uid = useId().replace(/:/g, '');
  const menuId = `ctxmenu-${uid}`;
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'Context menu open',
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // The menu stays rendered while it fades out.
  const { present } = usePresence(isOpen, menuRef);
  const pendingFocus = useRef<'first' | 'last' | null>(null);

  const openWith = (focus: 'first' | 'last' | null) => {
    pendingFocus.current = focus;
    if (isOpen && focus && menuRef.current) {
      focusMenuItem(menuRef.current, focus);
      pendingFocus.current = null;
      return;
    }
    setOpen(true);
  };

  const close = useCallback(
    (returnFocus: boolean) => {
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    },
    [setOpen],
  );

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return;
    setMenuRovingItem(menuRef.current);
    if (pendingFocus.current) {
      focusMenuItem(menuRef.current, pendingFocus.current);
      pendingFocus.current = null;
    }
  });

  useFloating({ open: present, anchor: rootRef, floating: menuRef, shift: 'both', ...placement });

  // Escape returns focus to the trigger when it was inside the menu button; a
  // press outside leaves it where the user put it.
  useDismiss({
    open: isOpen,
    ignore: [rootRef],
    onDismiss: (reason) => close(reason === 'escape' && !!rootRef.current?.contains(document.activeElement)),
  });

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openWith('first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openWith('last');
    }
  };

  const onTriggerClick = () => {
    if (isOpen) close(false);
    else openWith('first');
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!menuRef.current) return;
    if (handleMenuKeydown(e.nativeEvent, menuRef.current)) return;
    if (e.key === 'Tab') close(false);
  };

  return {
    menuId,
    isOpen,
    present,
    setOpen,
    openWith,
    close,
    rootRef,
    triggerRef,
    menuRef,
    onTriggerKeyDown,
    onTriggerClick,
    onMenuKeyDown,
  };
}
