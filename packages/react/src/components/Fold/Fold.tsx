import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { inertProps } from '../../internal/inert';
import styles from '@orvain/styles/components/Fold/Fold.module.css';

export interface FoldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Open (content shown) or shut. */
  open: boolean;
  /** Id of the fold, for the toggle's `aria-controls`. */
  id?: string | undefined;
  className?: string | undefined;
  /** The content also fades as it opens and shuts, and is hidden once shut. */
  fade?: boolean | undefined;
  /** The content that folds. */
  children?: ReactNode;
}

/**
 * Fold — content that opens and closes in place under a toggle: a grid row
 * that grows to its own height, on the `collapse` recipe (motion.duration.base, standard easing). While shut,
 * the content leaves the tab order and screen readers skip it. Point the
 * toggle's `aria-controls` at `id`. Other attributes (a `role`, an
 * `aria-label`, `data-*`) go on the folding element.
 */
export const Fold = forwardRef<HTMLDivElement, FoldProps>(function Fold({ open, id, className, fade, children, ...rest }, ref) {
  return (
    <div ref={ref} {...rest} id={id} className={clsx(styles.root, className)} data-open={open ? '' : undefined} data-fade={fade ? '' : undefined} {...inertProps(!open)}>
      <div className={styles.inner}>{children}</div>
    </div>
  );
});
