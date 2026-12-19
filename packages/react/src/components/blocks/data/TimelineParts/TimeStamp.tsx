import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Badge } from '../../../Badge';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TimeStamp.module.css';

/** `muted` is the resting look, `live` (ink text) the time that is happening now, `late` (warning text) one that has slipped. */
export type TimeStampTone = 'muted' | 'live' | 'late';

export interface TimeStampProps extends Omit<HTMLAttributes<HTMLTimeElement>, 'children'> {
  /** The time or date as it reads ("2:05 PM", "Fri"). */
  children: ReactNode;
  /** Machine-readable value of the `<time>` element ("14:05", "2026-12-04"). */
  dateTime?: string | undefined;
  /** Colour of the label. Default `muted`. */
  tone?: TimeStampTone;
}

/**
 * The time or date chip of the Timeline family: a soft neutral pill (Badge) in a `<time>`, tabular figures.
 * Only the label colour changes with `tone`; the fill stays the neutral soft one.
 */
export const TimeStamp = forwardRef<HTMLTimeElement, TimeStampProps>(
  ({ children, dateTime, tone = 'muted', className, ...rest }, ref) => (
    <time ref={ref} dateTime={dateTime} data-tone={tone} className={clsx(styles.root, className)} {...rest}>
      <Badge intent="neutral" appearance="soft" size="xs" pill className={clsx(styles.badge, tone === 'live' && styles.live, tone === 'late' && styles.late)}>
        {children}
      </Badge>
    </time>
  ),
);
TimeStamp.displayName = 'TimeStamp';
