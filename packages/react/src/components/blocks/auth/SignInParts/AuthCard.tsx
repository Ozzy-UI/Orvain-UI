import { type FormEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { styles } from './shell';

export interface AuthCardProps {
  children: ReactNode;
  /** The card is a form when it has a label: Enter submits. */
  formLabel?: string | undefined;
  /** The card swaps its content: the entrance plays again. */
  swap?: boolean | undefined;
  /** Card width in px (404 by default). */
  width?: number | undefined;
  onSubmit?: () => void;
}

/** The auth card: r20, white, a quiet lift. A form (Enter submits) or a plain box. */
export function AuthCard({ children, formLabel, swap, width, onSubmit }: AuthCardProps) {
  const cls = clsx(styles.card, swap && styles.swap);
  const style = width ? ({ ['--au-cw' as string]: `${width}px` } as const) : undefined;
  return formLabel !== undefined ? (
    <form
      className={cls}
      style={style}
      noValidate
      aria-label={formLabel}
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      {children}
    </form>
  ) : (
    <div className={cls} style={style}>
      {children}
    </div>
  );
}
