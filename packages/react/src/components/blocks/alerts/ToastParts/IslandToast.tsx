import type { CSSProperties, ReactNode } from 'react';
import { clsx } from 'clsx';
import { CountdownRing, type PillStatus } from './CountdownRing';
import { ToastFace } from './ToastFace';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

export interface IslandToastProps {
  title: ReactNode;
  /** The one action (Undo); its icon sits before the label. */
  action: ReactNode;
  actionIcon?: ReactNode;
  onAction: () => void;
  dismissLabel: string;
  onDismiss: () => void;
  /** How long the toast stays, in ms: the ring runs down over it. */
  duration: number;
  /** The case the pill tells: its disc's colour and mark. Default `info`. */
  status?: PillStatus;
  className?: string | undefined;
}

/**
 * A timed island toast a block shows in place (the "2 archived · Undo" kind): the shared ink pill and toast face,
 * with the ring running down while the action can still be taken. The caller places it and removes it when the
 * time is up.
 */
export function IslandToast({ title, action, actionIcon, onAction, dismissLabel, onDismiss, duration, status = 'info', className }: IslandToastProps) {
  return (
    <div className={clsx(styles.island, styles['intent-info'], className)} data-timed="" style={{ '--t-duration': `${duration}ms` } as CSSProperties}>
      <ToastFace look="island" title={title} mark={<CountdownRing status={status} />} action={action} actionIcon={actionIcon} onAction={onAction} dismissLabel={dismissLabel} onDismiss={onDismiss} />
    </div>
  );
}
