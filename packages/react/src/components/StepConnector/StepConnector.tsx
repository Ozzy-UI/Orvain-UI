import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/StepConnector/StepConnector.module.css';

export type StepConnectorOrientation = 'horizontal' | 'vertical';

export interface StepConnectorProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** `horizontal` joins bullets in a row, `vertical` in a column. Default `horizontal`. */
  orientation?: StepConnectorOrientation;
}

/**
 * The grey hairline between two step bullets. The layout places it (it grows in a flex row and
 * stretches in a flex column); it is decorative and hidden from assistive tech.
 */
export const StepConnector = forwardRef<HTMLSpanElement, StepConnectorProps>(
  ({ orientation = 'horizontal', className, ...rest }, ref) => (
    <span
      ref={ref}
      className={clsx(styles.root, styles[orientation], className)}
      data-orientation={orientation}
      aria-hidden="true"
      {...rest}
    />
  ),
);

StepConnector.displayName = 'StepConnector';
