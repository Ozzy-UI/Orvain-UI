import { useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { FlatButton } from '../../../FlatButton';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

export interface SendButtonProps {
  children: ReactNode;
  busy?: boolean;
  /** Kept for callers; the label stays while busy so the button keeps its name. */
  busyLabel?: string;
  /** Submit by default; "button" for the secondary "Send another". */
  type?: 'submit' | 'button';
  secondary?: boolean;
  onClick?: () => void;
  trailing?: ReactNode;
  /** An icon before the label (a download glyph). */
  leading?: ReactNode;
  className?: string;
}

/** A submit button that works in place: it holds its width, swaps its label for a spinner and a fill, and stays focusable (aria-busy, not disabled). */
export function SendButton({ children, busy = false, type = 'submit', secondary = false, onClick, trailing, leading, className }: SendButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const width = useRef<number | null>(null);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (busy) {
      width.current = el.offsetWidth;
      el.style.width = `${width.current}px`;
    } else {
      el.style.width = '';
    }
  }, [busy]);
  return (
    <FlatButton
      ref={ref}
      type={type}
      variant={secondary ? 'soft' : 'primary'}
      intent="neutral"
      size="44"
      pill
      leftIcon={!!leading}
      swapLeftIcon={leading ?? null}
      rightIcon={!!trailing && !busy}
      swapRightIcon={busy ? null : trailing}
      loading={busy}
      className={clsx(!secondary && styles.send, className)}
      onClick={() => onClick?.()}
    >
      {children}
    </FlatButton>
  );
}
