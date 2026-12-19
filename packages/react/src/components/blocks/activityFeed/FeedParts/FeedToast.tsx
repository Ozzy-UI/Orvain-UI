import { useCallback, useEffect, useRef, useState } from 'react';
import type { IconSource } from '@orvain/icons';
import { motionMs } from '@orvain/utils';
import { Fold } from '../../../Fold';
import { ToastChip } from '../../overlay/Toast/ToastChip';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedToastAction {
  label: string;
  icon?: IconSource;
  onClick: () => void;
}

export interface FeedToastProps {
  message: string;
  icon?: IconSource | undefined;
  actions?: FeedToastAction[] | undefined;
  /** How long it stays, in milliseconds. */
  ms?: number | undefined;
  onDone: () => void;
}

/**
 * The base Toast chip (ink) in a reserved row of the card, in the flow: it opens a Fold under the
 * content (never over a button or a line), shows a message, an optional glyph and up to two actions
 * (Undo, View), and folds shut after `ms` or when an action is pressed. Reduced motion: instant.
 * Self-contained: a block renders it where the row belongs (the card's foot, or right above a docked composer).
 * Internal to the activity feed blocks.
 */
export function FeedToast({ message, icon, actions = [], ms = 3600, onDone }: FeedToastProps) {
  const [open, setOpen] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const current = useRef(message);
  current.current = message;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Opens on the next frame so the Fold grows from nothing.
  useEffect(() => {
    const id = requestAnimationFrame(() => setOpen(true));
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(timer.current);
    };
  }, []);
  // A new message replaces the old one in the same row: it stays open for its own time.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    clearTimeout(timer.current);
    setOpen(true);
  }, [message]);

  const leave = useCallback(() => {
    const shown = current.current;
    setOpen(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      // An action may have put a new toast in this row: it is not ours to close.
      if (current.current === shown) done.current();
    }, motionMs(slot.current, 'base'));
  }, []);

  return (
    <Fold ref={slot} open={open} fade className={styles.toastSlot}>
      <div className={styles.toastRow}>
        <ToastChip
          title={message}
          icon={icon}
          action={actions.map((a) => ({
            label: a.label,
            icon: a.icon,
            onClick: () => {
              a.onClick();
              leave();
            },
          }))}
          duration={ms}
          onDismiss={leave}
        />
      </div>
    </Fold>
  );
}
