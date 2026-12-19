import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enDataTimeline } from '@orvain/utils';
import { TimelineConnectorLine } from '../TimelineConnectorLine';
import { useMessages } from '../../../../internal/useMessages';
import { TimeStamp } from './TimeStamp';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/NowMarker.module.css';

export interface NowMarkerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The time shown after the label ("2:05 PM"). Without it only the label shows. */
  time?: string | undefined;
  /** Machine-readable value of the time ("14:05"). */
  dateTime?: string | undefined;
  /** Replaces the label. Default `data.timeline.now` ("Now"). */
  label?: string | undefined;
  /** `horizontal` (default): the chip, then a hairline to the end of the row. `vertical`: the chip, then a hairline
   *  running down a time axis. */
  axis?: 'horizontal' | 'vertical';
  /** Content after the line (a Badge such as "4 still open"). Horizontal only. */
  trailing?: ReactNode;
}

/**
 * Where "now" sits on a timeline: a live TimeStamp ("Now · 2:05 PM") and a hairline to the end.
 * Nothing pulses; the chip is ink text on the neutral soft pill.
 */
export const NowMarker = forwardRef<HTMLDivElement, NowMarkerProps>(
  ({ time, dateTime, label, axis = 'horizontal', trailing, className, ...rest }, ref) => {
    const t = useMessages(enDataTimeline);
    const now = label ?? t('data.timeline.now');
    return (
      <div ref={ref} data-axis={axis} className={clsx(styles.root, axis === 'vertical' && styles.vertical, className)} {...rest}>
        <TimeStamp tone="live" dateTime={dateTime}>
          {time ? `${now} · ${time}` : now}
        </TimeStamp>
        <TimelineConnectorLine orientation={axis} className={styles.line} />
        {axis === 'horizontal' && trailing != null ? <span className={styles.trailing}>{trailing}</span> : null}
      </div>
    );
  },
);
NowMarker.displayName = 'NowMarker';
