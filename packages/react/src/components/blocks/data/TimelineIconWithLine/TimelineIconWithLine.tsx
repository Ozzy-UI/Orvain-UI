import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconTimelineCar, type IconSource } from '@orvain/icons';
import { TimelineConnectorLine, type TimelineProgressState } from '../TimelineConnectorLine';
import { TimelineStatusIcon, type TimelineStatusIconState } from '../TimelineStatusIcon';
import styles from '@orvain/styles/components/blocks/data/TimelineIconWithLine/TimelineIconWithLine.module.css';

/** Figma "Lines": connectors above and below (`both`) or only below (`bottom`, first item).
 *  `top` and `none` end a timeline (last item), with and without the line above. */
export type TimelineIconWithLineLines = 'both' | 'bottom' | 'top' | 'none';
/** Figma "Style": `v1` lines touch the circle, `v2` leaves a 4px gap. */
export type TimelineIconWithLineVersion = 'v1' | 'v2';

export interface TimelineIconWithLineProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "State". Default `default`. */
  state?: TimelineProgressState;
  /** Figma "Lines". Default `both`. */
  lines?: TimelineIconWithLineLines;
  /** Figma "Style". Default `v1`. */
  version?: TimelineIconWithLineVersion;
  /** Swap icon. Default the Figma car glyph. */
  icon?: IconSource | undefined;
  /** Spoken status; when set the circle gets `role="img"` with this name. */
  statusLabel?: string | undefined;
}

const ICON_STATE: Record<TimelineProgressState, TimelineStatusIconState> = {
  default: 'default',
  active: 'active',
  'in-progress': 'in-progress',
  error: 'error',
  success: 'success',
  disabled: 'cancelled',
};

/** Figma "Combined Timeline Icon [1.0]" (7237:3512). */
export const TimelineIconWithLine = forwardRef<HTMLSpanElement, TimelineIconWithLineProps>(
  ({ state = 'default', lines = 'both', version = 'v1', icon = iconTimelineCar, statusLabel, className, ...rest }, ref) => (
    <span ref={ref} className={clsx(styles.root, styles[version], className)} {...rest}>
      {lines === 'both' || lines === 'top' ? (
        <TimelineConnectorLine state={state} className={clsx(styles.bar, styles.barTop)} />
      ) : null}
      <TimelineStatusIcon
        className={styles.circle}
        appearance="border"
        state={ICON_STATE[state]}
        icon={icon}
        statusLabel={statusLabel}
      />
      {lines === 'none' ? null : (
        // `top` keeps an invisible lower half so the circle stays centred.
        <TimelineConnectorLine
          state={state}
          className={clsx(styles.bar, styles.barBottom, lines === 'top' && styles.barHidden)}
        />
      )}
    </span>
  ),
);
TimelineIconWithLine.displayName = 'TimelineIconWithLine';
