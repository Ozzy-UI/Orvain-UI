import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

export interface TourCardFooterProps extends PartProps {
  /**
   * `split`: a ruled footer, progress at the start and the buttons at the end.
   * `row`: a ruled row of buttons, the last one pushed to the end (Back, Skip tour, Next).
   * `bare`: no rule, one tight row (a round Back, a progress line, Next).
   */
  look?: 'split' | 'row' | 'bare' | undefined;
  /** `split`: what sits at the start, usually a TourCardProgress with a label. */
  progress?: ReactNode;
}

/** The card's buttons. */
export function TourCardFooter({ look = 'split', progress, className, children }: TourCardFooterProps) {
  if (look === 'split') {
    return (
      <div className={clsx(styles.footer, className)}>
        {progress}
        <span className={styles.actions}>{children}</span>
      </div>
    );
  }
  return <div className={clsx(styles.footer, look === 'row' ? styles.footerRow : styles.footerBare, className)}>{children}</div>;
}
