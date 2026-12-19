import { forwardRef, useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { HoldClock, HOLD_FOCUS, HOLD_HOVER } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { FlatButton } from '../../../FlatButton';
import { CountdownRing, type PillStatus } from '../../alerts/ToastParts/CountdownRing';
import styles from '@orvain/styles/components/blocks/overlay/Toast/ToastChip.module.css';

export interface ToastChipAction {
  label: string;
  onClick: () => void;
  /** A glyph before the label, for example the undo arrow. */
  icon?: IconSource | undefined;
}

export interface ToastChipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The words, for example "Conversation archived". */
  title: ReactNode;
  /** A second, quieter line under the words; the first line then reads as its heading. */
  description?: ReactNode;
  /** The case the chip tells: a solid disc in its colour with its mark (check, info, warning, X, refresh; a spinner
   *  for `busy`), the ring running round it. Default `info`. */
  status?: PillStatus | undefined;
  /** Short for `status="success"`: the thing is done. */
  tick?: boolean | undefined;
  /** A glyph before the words, in place of the status ring. */
  icon?: IconSource | undefined;
  /** A picture before the words (an icon tile, a face), in place of the ring; it sits concentric with the pill's start. */
  leading?: ReactNode;
  /** One action, such as Undo, or a short list of them. Pressing one only runs its handler: the block decides
   *  whether the chip then leaves. */
  action?: ToastChipAction | ToastChipAction[] | undefined;
  /** Calls `onDismiss` after this many ms; the clock holds while the pointer or focus is on the chip and starts
   *  again when `title` (a string) changes. Default `null`: the chip stays until the block removes it. */
  duration?: number | null | undefined;
  /** The time is up. */
  onDismiss?: (() => void) | undefined;
}

/**
 * ToastChip — the Toast pill as a plain piece: the island pill of the Toast (ink pill, case disc and ring, words, paper
 * actions). A block renders it itself and places it (inline, at the foot of a card, under a bell): there is no
 * provider, no page-corner stack and no dismiss button. It is a polite status (`role="status"`), with one or two
 * actions and an optional timeout (the ring runs down over it).
 */
export const ToastChip = forwardRef<HTMLDivElement, ToastChipProps>(function ToastChip(
  { title, description, status, tick = false, icon, leading, action, duration = null, onDismiss, className, style, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest },
  ref,
) {
  const actions = action ? (Array.isArray(action) ? action : [action]) : [];
  const done = useRef(onDismiss);
  done.current = onDismiss;
  // The clock: it holds while the pointer or focus is on the chip.
  const clock = useRef<HoldClock>(null as unknown as HoldClock);
  clock.current ??= new HoldClock(() => done.current?.());
  const restartKey = typeof title === 'string' || typeof title === 'number' ? title : null;
  useEffect(() => {
    const c = clock.current;
    if (duration == null) return;
    c.start(duration);
    return () => c.clear();
  }, [duration, restartKey]);
  const hasLeading = leading != null && leading !== false;
  return (
    <div
      ref={ref}
      role="status"
      data-timed={duration != null ? '' : undefined}
      className={clsx(styles.chip, hasLeading && styles.hasLeading, actions.length > 0 && styles.hasAction, description != null && styles.twoLine, className)}
      style={duration != null ? ({ '--t-duration': `${duration}ms`, ...style } as CSSProperties) : style}
      onMouseEnter={(e) => { clock.current.hold(HOLD_HOVER); onMouseEnter?.(e); }}
      onMouseLeave={(e) => { clock.current.release(HOLD_HOVER); onMouseLeave?.(e); }}
      onFocus={(e) => { clock.current.hold(HOLD_FOCUS); onFocus?.(e); }}
      onBlur={(e) => { clock.current.release(HOLD_FOCUS); onBlur?.(e); }}
      {...rest}
    >
      {hasLeading ? (
        <span className={styles.leading}>{leading}</span>
      ) : icon != null ? (
        <span className={styles.glyph} aria-hidden="true"><IconBase icon={icon} size="md" /></span>
      ) : (
        <span className={styles.ring} aria-hidden="true">
          <CountdownRing key={restartKey ?? undefined} status={status ?? (tick ? 'success' : 'info')} />
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {description != null ? <span className={styles.desc}>{description}</span> : null}
      </span>
      {actions.length ? (
        <span className={styles.actions}>
          {actions.map((a) => (
            <FlatButton
              key={a.label}
              variant="secondary"
              surface="ink"
              size="xs"
              pill
              rightIcon={false}
              leftIcon={a.icon != null}
              swapLeftIcon={a.icon != null ? <IconBase icon={a.icon} size="sm" /> : null}
              className={styles.action}
              onClick={a.onClick}
            >
              {a.label}
            </FlatButton>
          ))}
        </span>
      ) : null}
    </div>
  );
});
