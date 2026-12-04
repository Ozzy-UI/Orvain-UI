import { forwardRef, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { FlatButton } from '../../../FlatButton';
import { StatusIcon } from '../../../StatusIcon';
import styles from '@orvain/styles/components/blocks/overlay/Toast/ToastChip.module.css';

/** `ink` (default): the inverse pill, black in light and white in dark. `surface`: a raised chip in the card
 *  colour. `glass`: a frosted chip for a photo or a busy stage (the Card's glass look). */
export type ToastChipTone = 'ink' | 'surface' | 'glass';
/** `sm` (default) is 36px tall, `md` 40px. */
export type ToastChipSize = 'sm' | 'md';

export interface ToastChipAction {
  label: string;
  onClick: () => void;
  /** A glyph before the label, for example the undo arrow. */
  icon?: IconSource | undefined;
  /** `quiet` (default): words only. `tint`: a tinted chip button. */
  look?: 'quiet' | 'tint' | undefined;
}

export interface ToastChipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The words, for example "Conversation archived". */
  title: ReactNode;
  /** A second, quieter line under the words; the first line then reads as its heading. */
  description?: ReactNode;
  /** Default `ink`. */
  tone?: ToastChipTone | undefined;
  /** Default `sm`. */
  size?: ToastChipSize | undefined;
  /** A green tick before the words. Default false. */
  tick?: boolean | undefined;
  /** A glyph before the words (instead of the tick). */
  icon?: IconSource | undefined;
  /** A picture before the words (an icon tile, a face); it sits concentric with the pill's start. */
  leading?: ReactNode;
  /** One action, such as Undo, or a short list of them. Pressing one only runs its handler: the block decides
   *  whether the chip then leaves. */
  action?: ToastChipAction | ToastChipAction[] | undefined;
  /** Calls `onDismiss` after this many ms; the clock holds while the pointer or focus is on the chip and starts
   *  again when `title` (a string) changes. Default `null`: the chip stays until the block removes it. */
  duration?: number | null | undefined;
  /** The time is up. */
  onDismiss?: (() => void) | undefined;
  /** Plays the chip's way out (a fade); remove it afterwards. Default false. */
  leaving?: boolean | undefined;
}

/**
 * ToastChip — the chip-sized Toast as a plain piece. A block renders it itself and places it (inline, at the
 * foot of a card, under a bell): there is no provider, no page-corner stack and no dismiss button. It is a
 * polite status (`role="status"`), with an optional tick, one or two actions and an optional timeout.
 */
export const ToastChip = forwardRef<HTMLDivElement, ToastChipProps>(function ToastChip(
  { title, description, tone = 'ink', size = 'sm', tick = false, icon, leading, action, duration = null, onDismiss, leaving = false, className, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest },
  ref,
) {
  const actions = action ? (Array.isArray(action) ? action : [action]) : [];
  const done = useRef(onDismiss);
  done.current = onDismiss;
  // The clock: it holds while the pointer or focus is on the chip.
  const clock = useRef<{ id: ReturnType<typeof setTimeout> | null; left: number; since: number; held: number }>({ id: null, left: 0, since: 0, held: 0 });
  const run = () => {
    const c = clock.current;
    if (c.id != null || c.held > 0 || c.left <= 0) return;
    c.since = Date.now();
    c.id = setTimeout(() => { c.id = null; c.left = 0; done.current?.(); }, c.left);
  };
  const hold = (by: number) => {
    const c = clock.current;
    c.held |= by;
    if (c.id == null) return;
    clearTimeout(c.id);
    c.id = null;
    c.left = Math.max(1, c.left - (Date.now() - c.since));
  };
  const release = (by: number) => {
    clock.current.held &= ~by;
    run();
  };
  const restartKey = typeof title === 'string' || typeof title === 'number' ? title : null;
  useEffect(() => {
    const c = clock.current;
    if (duration == null) return;
    c.left = duration;
    run();
    return () => {
      if (c.id != null) clearTimeout(c.id);
      c.id = null;
      c.left = 0;
    };
  }, [duration, restartKey]);
  const mark = !leading && (tick || icon != null);
  return (
    <div
      ref={ref}
      role="status"
      data-tone={tone}
      className={clsx(styles.chip, styles[tone], size === 'md' && styles.md, mark && styles.hasMark, leading != null && leading !== false && styles.hasLeading, actions.length > 0 && styles.hasAction, description != null && styles.twoLine, leaving && styles.leaving, className)}
      onMouseEnter={(e) => { hold(1); onMouseEnter?.(e); }}
      onMouseLeave={(e) => { release(1); onMouseLeave?.(e); }}
      onFocus={(e) => { hold(2); onFocus?.(e); }}
      onBlur={(e) => { release(2); onBlur?.(e); }}
      {...rest}
    >
      {leading != null && leading !== false ? <span className={styles.leading}>{leading}</span> : null}
      {mark ? (
        <span className={styles.mark} aria-hidden="true">
          {icon != null ? <IconBase icon={icon} size="md" /> : <StatusIcon status="done" className={styles.tick} aria-hidden="true" />}
        </span>
      ) : null}
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {description != null ? <span className={styles.desc}>{description}</span> : null}
      </span>
      {actions.length ? (
        <span className={styles.actions}>
          {actions.map((a) => (
            <FlatButton
              key={a.label}
              variant={a.look === 'tint' ? (tone === 'ink' ? 'secondary' : 'soft') : 'tertiary'}
              intent={tone === 'ink' ? 'inverse' : 'neutral'}
              chip={a.look === 'tint' && tone === 'ink'}
              size="3xs"
              pill
              rightIcon={false}
              leftIcon={a.icon != null}
              swapLeftIcon={a.icon != null ? <IconBase icon={a.icon} size="sm" /> : null}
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
