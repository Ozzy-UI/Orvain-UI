import { useCallback, useRef, useState } from 'react';
import type { PasswordField } from './usePasswordField';

export interface PasswordCardOptions {
  /** Start with the card open. Default true. */
  defaultOpen?: boolean | undefined;
}

/**
 * When the card that describes a password field is open: on focus and while
 * typing; Escape hides it until you type again; leaving the field closes it.
 * Internal to the Password popover blocks.
 */
export function usePasswordCard(field: PasswordField, { defaultOpen = true }: PasswordCardOptions = {}) {
  const [open, setOpen] = useState(defaultOpen);
  const hush = useRef(false);
  const { inputRef, say, t } = field;

  const show = useCallback(() => {
    if (!hush.current) setOpen(true);
  }, []);
  /** Escape or a press outside. */
  const dismiss = useCallback(
    (reason: 'escape' | 'outside' | 'focusout', card?: Element | null) => {
      setOpen(false);
      if (reason !== 'escape') return;
      hush.current = true;
      say(t('popover.password.cardHidden'));
      if (card?.contains(document.activeElement)) inputRef.current?.focus({ preventScroll: true });
    },
    [inputRef, say, t],
  );
  return {
    open,
    /** Close the card without hushing it (a suggestion was used). */
    close: () => setOpen(false),
    dismiss,
    /** Wire to the input's focus. */
    onFocus: show,
    /** Wire to the input's change: typing shows the card again. */
    onTyped: () => {
      hush.current = false;
      setOpen(true);
    },
    /** Focus left the whole field group. */
    onLeave: () => {
      hush.current = false;
      setOpen(false);
    },
  };
}
