import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/data/TimelineConnectorLine/TimelineConnectorLine.module.css';

/** Figma "State" axis shared by Timeline Progress Bar. and Combined Timeline Icon [1.0]. */
export type TimelineProgressState = 'default' | 'active' | 'in-progress' | 'error' | 'success' | 'disabled';

export interface TimelineConnectorLineProps extends HTMLAttributes<HTMLSpanElement> {
  /** `solid` (default). `dashed` is kept for compatibility only and draws the same solid hairline:
   *  a rail is never dotted or dashed (the road ahead reads from its empty nodes). */
  look?: TimelineConnectorLineLook;
  /** `vertical` (default) or `horizontal` (a row of steps). */
  orientation?: 'vertical' | 'horizontal';
  /** Thickness: `fine` is a slightly firmer line. Unset keeps the hairline (or `--tpb-width`). */
  weight?: TimelineConnectorLineWeight;
  /** Length of the segment: `sm` 48px or `md` 64px. Unset keeps the 80px default (or `--tpb-length`,
   *  `auto` to take the room it is given). */
  length?: TimelineConnectorLineLength;
  /** Track colour: `subtle` (default, border-subtle) or `soft`. Unset keeps the subtle default (or `--tpb-track`). */
  tone?: TimelineConnectorLineTone;
  /** Rounding of the two ends: `round` (pill), `soft` or `square`. Unset keeps the pill (or `--tpb-radius`). */
  ends?: TimelineConnectorLineEnds;
}

/** Thickness of the rail. */
export type TimelineConnectorLineWeight = 'fine';
/** Length of one rail segment. */
export type TimelineConnectorLineLength = 'sm' | 'md';
/** Track colour of the rail. */
export type TimelineConnectorLineTone = 'subtle' | 'soft';
/** Rounding of the rail's ends. */
export type TimelineConnectorLineEnds = 'round' | 'soft' | 'square';

/** Stroke of the rail. Always drawn solid; `dashed` is accepted for compatibility (@deprecated: use `solid`). */
export type TimelineConnectorLineLook = 'solid' | 'dashed';

const WEIGHT_CLASS: Record<TimelineConnectorLineWeight, string | undefined> = {
  fine: styles.weightFine,
};
const LENGTH_CLASS: Record<TimelineConnectorLineLength, string | undefined> = {
  sm: styles.lengthSm,
  md: styles.lengthMd,
};
const TONE_CLASS: Record<TimelineConnectorLineTone, string | undefined> = {
  subtle: styles.toneSubtle,
  soft: styles.toneSoft,
};
const ENDS_CLASS: Record<TimelineConnectorLineEnds, string | undefined> = {
  round: styles.endsRound,
  soft: styles.endsSoft,
  square: styles.endsSquare,
};

/** Figma "Timeline Progress Bar." (7236:2096): the decorative connector, a grey hairline,
 *  and the shared rail of the Timeline family (blocks size and colour it with
 *  `--tpb-width`, `--tpb-length`, `--tpb-track`, `--tpb-radius`, or with the
 *  `weight`, `length`, `tone` and `ends` options).
 *  Hidden from assistive tech; the status is announced by the timeline item. */
export const TimelineConnectorLine = forwardRef<HTMLSpanElement, TimelineConnectorLineProps>(
  ({ look = 'solid', orientation = 'vertical', weight, length, tone, ends, className, ...rest }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      className={clsx(
        styles.root,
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
