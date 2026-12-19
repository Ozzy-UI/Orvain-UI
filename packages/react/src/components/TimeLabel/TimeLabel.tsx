import { forwardRef, type HTMLAttributes } from 'react';
import { formatMediaTime } from '@orvain/utils';
import { Text } from '../Text';

/** `elapsed` "0:43", `remaining` "−0:53", `total` "0:32 / 1:00". */
export type TimeLabelKind = 'elapsed' | 'remaining' | 'total';

export interface TimeLabelProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Seconds: the time shown (for `total`, where playback is). */
  value: number;
  /** Default `elapsed`. */
  kind?: TimeLabelKind | undefined;
  /** `total` only: the length, in seconds. */
  total?: number | undefined;
  /** Where playback is now: ink. Otherwise muted. */
  now?: boolean | undefined;
  /** Sits on a picture: the colour comes from the glass it sits on. */
  onMedia?: boolean | undefined;
  /** Default `sm`. */
  size?: 'xs' | 'sm' | undefined;
}

/**
 * TimeLabel — a media time in tabular figures: the time played, the time left
 * ("−0:53") or the time over the length ("0:32 / 1:00"). One part for every
 * clock of the players, wave pills, transcript lines and chapter cards.
 */
export const TimeLabel = forwardRef<HTMLElement, TimeLabelProps>(({ value, kind = 'elapsed', total = 0, now = false, onMedia = false, size = 'sm', ...rest }, ref) => {
  const text = kind === 'remaining' ? `−${formatMediaTime(value)}` : kind === 'total' ? `${formatMediaTime(value)} / ${formatMediaTime(total)}` : formatMediaTime(value);
  return (
    <Text ref={ref} as="span" size={size === 'xs' ? 12 : 14} weight="medium" tone={onMedia ? 'inherit' : now ? 'primary' : 'muted'} numeric data-kind={kind} data-now={now ? '' : undefined} {...rest}>
      {text}
    </Text>
  );
});
TimeLabel.displayName = 'TimeLabel';
