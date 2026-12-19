import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { TimelineConnectorLine, type TimelineConnectorLineLook, type TimelineProgressState } from '../TimelineConnectorLine';
import { TimelineStatusIcon, type TimelineStatusIconSize, type TimelineStatusIconState } from '../TimelineStatusIcon';
import styles from '@orvain/styles/components/blocks/data/TimelineIconWithLine/TimelineIconWithLine.module.css';

/** Figma "Lines": connectors above and below (`both`) or only below (`bottom`, first item).
 *  `top` and `none` end a timeline (last item), with and without the line above. */
export type TimelineIconWithLineLines = 'both' | 'bottom' | 'top' | 'none';

export interface TimelineIconWithLineProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "State": sets the node (the rail is grey for every state). Default `default`. */
  state?: TimelineProgressState;
  /** Figma "Lines". Default `both`. */
  lines?: TimelineIconWithLineLines;
  /** The glyph in the node. No default: without one the node is empty (the current node draws a small centre mark). */
  icon?: IconSource | undefined;
  /** Spoken status; when set the circle gets `role="img"` with this name. */
  statusLabel?: string | undefined;
  /** Node size, which also sets the width of the column. Default `md`. */
  size?: TimelineStatusIconSize;
  /** `solid` (default) or `dashed` for both lines: dashed when this node has not happened yet. */
  look?: TimelineConnectorLineLook;
  /** Look of the line below only (a done node followed by a future one); defaults to `look`. */
  bottomLook?: TimelineConnectorLineLook;
}

const ICON_STATE: Record<TimelineProgressState, TimelineStatusIconState> = {
  default: 'default',
  active: 'active',
  'in-progress': 'in-progress',
  error: 'error',
  success: 'success',
  disabled: 'cancelled',
};

/** Figma "Combined Timeline Icon [1.0]" (7237:3512): a node with the grey hairline rail through it. */
export const TimelineIconWithLine = forwardRef<HTMLSpanElement, TimelineIconWithLineProps>(
  ({ state = 'default', lines = 'both', icon, statusLabel, size = 'md', look = 'solid', bottomLook, className, ...rest }, ref) => (
    <span ref={ref} className={clsx(styles.root, size === 'sm' && styles.sm, className)} {...rest}>
      {lines === 'both' || lines === 'top' ? (
        <TimelineConnectorLine look={look} className={clsx(styles.bar, styles.barTop)} />
      ) : null}
      <TimelineStatusIcon
        className={styles.circle}
        state={ICON_STATE[state]}
        size={size}
        icon={icon}
        statusLabel={statusLabel}
      />
      {lines === 'none' ? null : (
        // `top` keeps an invisible lower half so the circle stays centred.
        <TimelineConnectorLine
          look={bottomLook ?? look}
          className={clsx(styles.bar, styles.barBottom, lines === 'top' && styles.barHidden)}
        />
      )}
    </span>
  ),
);
TimelineIconWithLine.displayName = 'TimelineIconWithLine';
