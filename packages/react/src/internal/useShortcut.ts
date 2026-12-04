import { useEffect, useRef } from 'react';
import { isTypingTarget, matchesShortcut, shortcutWorksWhileTyping } from '@orvain/utils';

/**
 * Runs `onShortcut` when the page-wide keyboard `shortcut` ("Mod+K", "/") is
 * pressed, and cancels the key's default. A shortcut without Mod / Meta /
 * Control is ignored while the user types in a field. A key another handler
 * already handled (`defaultPrevented`) is left alone. Nothing is bound
 * without a shortcut.
 */
export function useShortcut(shortcut: string | undefined, onShortcut: (event: KeyboardEvent) => void): void {
  const latest = useRef(onShortcut);
  latest.current = onShortcut;
  useEffect(() => {
    if (!shortcut) return undefined;
    const whileTyping = shortcutWorksWhileTyping(shortcut);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (!matchesShortcut(event, shortcut)) return;
      if (!whileTyping && isTypingTarget(event.target)) return;
      event.preventDefault();
      latest.current(event);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shortcut]);
}
