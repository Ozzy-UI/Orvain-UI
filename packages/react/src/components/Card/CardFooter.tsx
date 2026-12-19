import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Card/Card.module.css';

/** `plain` (default) footer row, or a `tinted` full-bleed strip along the bottom of the card. */
export type CardFooterTone = 'plain' | 'tinted';

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** `tinted`: a full-bleed strip with a muted fill, reaching the card's edges (default `plain`). */
  tone?: CardFooterTone;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ tone = 'plain', className, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(styles.footer, tone === 'tinted' && styles['tone-tinted'], className)}
      data-tone={tone === 'tinted' ? tone : undefined}
      {...rest}
    />
  ),
);
CardFooter.displayName = 'CardFooter';
