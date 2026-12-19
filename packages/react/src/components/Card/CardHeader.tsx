import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Card/Card.module.css';

/** The card's top row (a title and its actions). */
export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.header, className)} {...rest} />
  ),
);
CardHeader.displayName = 'CardHeader';
