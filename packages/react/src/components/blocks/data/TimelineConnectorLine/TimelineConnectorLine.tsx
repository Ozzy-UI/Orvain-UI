import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/data/TimelineConnectorLine/TimelineConnectorLine.module.css';

/** Figma "State" axis shared by Timeline Progress Bar. and Combined Timeline Icon [1.0]. */
export type TimelineProgressState = 'default' | 'active' | 'in-progress' | 'error' | 'success' | 'disabled';

export interface TimelineConnectorLineProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma "State". Default `default` (grey track, no fill). */
  state?: TimelineProgressState;
  /** `solid` (default) or `dashed`: an upcoming segment, the track drawn as
   *  dashes (`--tpb-dash` / `--tpb-gap`). */
  look?: TimelineConnectorLineLook;
  /** `vertical` (default) or `horizontal` (a row of steps). */
  orientation?: 'vertical' | 'horizontal';
  /** Thickness: `thin` 1px, `fine` 1.5px or `regular` 2px. Unset keeps the 2px default (or `--tpb-width`). */
  weight?: TimelineConnectorLineWeight;
  /** Length of the segment: `sm` 48px, `md` 64px, `lg` 80px, or `fill` to take the room it is given.
   *  Unset keeps the 80px default (or `--tpb-length`). */
  length?: TimelineConnectorLineLength;
  /** Track colour. Unset keeps the subtle default (or `--tpb-track`). */
  tone?: TimelineConnectorLineTone;
  /** Rounding of the two ends: `round` (pill), `soft` or `square`. Unset keeps the pill (or `--tpb-radius`). */
  ends?: TimelineConnectorLineEnds;
}

/** Thickness of the rail. */
export type TimelineConnectorLineWeight = 'thin' | 'fine' | 'regular';
/** Length of one rail segment. */
export type TimelineConnectorLineLength = 'sm' | 'md' | 'lg' | 'fill';
/** Track colour of the rail. */
export type TimelineConnectorLineTone = 'subtle' | 'soft' | 'default' | 'strong' | 'ink' | 'brand';
/** Rounding of the rail's ends. */
export type TimelineConnectorLineEnds = 'round' | 'soft' | 'square';

/** Stroke of the rail: a solid track or dashes. */
export type TimelineConnectorLineLook = 'solid' | 'dashed';

const STATE_CLASS: Record<TimelineProgressState, string | undefined> = {
  default: undefined,
  active: styles.active,
  'in-progress': styles.inProgress,
  error: styles.error,
  success: styles.success,
  disabled: styles.disabled,
};

const WEIGHT_CLASS: Record<TimelineConnectorLineWeight, string | undefined> = {
  thin: styles.weightThin,
  fine: styles.weightFine,
  regular: styles.weightRegular,
};
const LENGTH_CLASS: Record<TimelineConnectorLineLength, string | undefined> = {
  sm: styles.lengthSm,
  md: styles.lengthMd,
  lg: styles.lengthLg,
  fill: styles.lengthFill,
};
const TONE_CLASS: Record<TimelineConnectorLineTone, string | undefined> = {
  subtle: styles.toneSubtle,
  soft: styles.toneSoft,
  default: styles.toneDefault,
  strong: styles.toneStrong,
  ink: styles.toneInk,
  brand: styles.toneBrand,
};
const ENDS_CLASS: Record<TimelineConnectorLineEnds, string | undefined> = {
  round: styles.endsRound,
  soft: styles.endsSoft,
  square: styles.endsSquare,
};

/** Figma "Timeline Progress Bar." (7236:2096): the decorative 2px connector,
 *  and the shared rail of the Timeline family (blocks size and colour it with
 *  `--tpb-width`, `--tpb-length`, `--tpb-track`, `--tpb-radius`, or with the
 *  `weight`, `length`, `tone` and `ends` options).
 *  Hidden from assistive tech; the status is announced by the timeline item. */
export const TimelineConnectorLine = forwardRef<HTMLSpanElement, TimelineConnectorLineProps>(
  ({ state = 'default', look = 'solid', orientation = 'vertical', weight, length, tone, ends, className, ...rest }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      className={clsx(
        styles.root,
        STATE_CLASS[state],
        look === 'dashed' && styles.dashed,
        orientation === 'horizontal' && styles.horizontal,
        weight && WEIGHT_CLASS[weight],
        length && LENGTH_CLASS[length],
        tone && TONE_CLASS[tone],
        ends && ENDS_CLASS[ends],
        className,
      )}
      {...rest}
    />
  ),
);
TimelineConnectorLine.displayName = 'TimelineConnectorLine';
