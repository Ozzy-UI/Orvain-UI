import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Scrim/Scrim.module.css';

export interface ScrimProps extends HTMLAttributes<HTMLDivElement> {
  /** Plays the fade-out while the surface over it leaves. */
  closing?: boolean | undefined;
  className?: string | undefined;
}

/**
 * Scrim — the dim behind a modal surface (Modal Overlay: overlay-heavy + 5px
 * blur). It fills its positioned parent, so a dialog or sheet shown inside a
 * block, or a phone stage, dims that box and not the whole window. Decorative:
 * hidden from screen readers; a press on it is the surface's "outside".
 */
export const Scrim = forwardRef<HTMLDivElement, ScrimProps>(function Scrim({ closing, className, ...rest }, ref) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-scrim=""
      data-closing={closing ? '' : undefined}
      className={clsx(styles.root, className)}
      {...rest}
    />
  );
});
