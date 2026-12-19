import { forwardRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { TimelineIconWithLine } from '../TimelineIconWithLine';
import type { TimelineProgressState } from '../TimelineConnectorLine';
import { TimeStamp } from './TimeStamp';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TimelineRow.module.css';

export interface TimelineRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onClick'> {
  /** The state of the node: `active` is the current step, `success` a done one, `default` one that waits. Default `default`. */
  state?: TimelineProgressState;
  /** The glyph in the node. Without one the node is empty (the current node draws a small mark). */
  icon?: IconSource | undefined;
  /** The time column before the node: text becomes a TimeStamp, a node is drawn as it is. */
  time?: ReactNode;
  /** The last row: the rail ends at its node. */
  last?: boolean;
  /** The rail below this row leads to something that has not happened yet, so it is dashed. */
  futureRail?: boolean;
  /** For a row that opens something (the content shows more): sets `aria-expanded`. Only meaningful with `onClick`. */
  expanded?: boolean | undefined;
  /** Spoken status of the node. */
  statusLabel?: string | undefined;
  /** The main content. */
  children?: ReactNode;
  /** Content at the end of the row (a badge, an action). */
  trailing?: ReactNode;
  /** Where the trailing slot sits: `hug` right after the content (default), `end` on the row's far edge, so the
   *  trailing items of every row line up in one column (times down a rail). */
  trailingAt?: 'hug' | 'end';
  /** Makes the row interactive: it gets hover, focus-visible, `role="button"` and Enter / Space. Default: true when `onClick` is set. */
  interactive?: boolean | undefined;
  /** Fired when the interactive row is activated (click, Enter or Space). */
  onClick?: () => void;
}

/**
 * One row of a timeline: an optional time column, the node on the grey rail, the content and a trailing slot.
 * Built on TimelineIconWithLine, so the node and rail look is the shared one. The row is only highlighted on hover
 * when it is interactive; the current row is marked with the softer surface.
 */
export const TimelineRow = forwardRef<HTMLDivElement, TimelineRowProps>(
  (
    { state = 'default', icon, time, last = false, futureRail = false, expanded, statusLabel, children, trailing, trailingAt = 'hug', interactive: interactiveProp, onClick, className, onKeyDown, ...rest },
    ref,
  ) => {
    const interactive = interactiveProp ?? onClick != null;
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || !interactive || event.target !== event.currentTarget) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onClick?.();
      }
    };
    return (
      // role="button", the tab stop and the key handler are set together when the row is interactive.
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div
        ref={ref}
        data-state={state}
        data-interactive={interactive || undefined}
        aria-current={state === 'active' ? 'step' : undefined}
        {...(interactive
          ? { role: 'button', tabIndex: 0, 'aria-expanded': expanded, ...(onClick ? { onClick } : {}) }
          : {})}
        onKeyDown={handleKeyDown}
        className={clsx(styles.root, className)}
        {...rest}
      >
        {time != null ? <div className={styles.time}>{typeof time === 'string' ? <TimeStamp>{time}</TimeStamp> : time}</div> : null}
        <TimelineIconWithLine
          className={styles.node}
          state={state}
          lines={last ? 'none' : 'bottom'}
          bottomLook={futureRail ? 'dashed' : 'solid'}
          icon={icon}
          statusLabel={statusLabel}
        />
        <div className={clsx(styles.content, trailing != null && trailingAt === 'hug' && styles.hug)}>{children}</div>
        {trailing != null ? <div className={styles.trailing}>{trailing}</div> : null}
      </div>
    );
  },
);
TimelineRow.displayName = 'TimelineRow';
