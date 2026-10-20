import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/internal/FieldEdgeButton.module.css';

export interface FieldEdgeButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `segment`: the button owns a divided segment of the field and its
   *  states fill it. `inline`: the button sits in the field's content and
   *  its states stay on its own chip. */
  variant: 'segment' | 'inline';
  /** Which edge of the field a segment sits on. Default `end`. */
  edge?: 'start' | 'end';
}

/** Icon-only button inside a field box; see FieldEdgeButton.module.css for
 *  the geometry each variant takes from the field. */
export const FieldEdgeButton = forwardRef<HTMLButtonElement, FieldEdgeButtonProps>(
  ({ variant, edge = 'end', type = 'button', className, ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      className={clsx(styles.button, styles[variant], edge === 'start' && styles.start, className)}
      {...rest}
    />
  ),
);

FieldEdgeButton.displayName = 'FieldEdgeButton';
