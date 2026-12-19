import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { chartScale, type ChartPaint, type ChartTexture } from '@orvain/utils';
// From the file, not the folder index: Rollup emits an import it traces
// through an index after the direct ones, and AverageLine's CSS must load
// before this sheet, which the band shares.
import {
  AverageLine,
  type AverageLineColor,
  type AverageLineLineStyle,
  type AverageLineTagPlacement,
} from '../AverageLine/AverageLine';
import { useChartScale } from '../ChartFrame/chartScale';
import { ChartReferenceBand } from './ChartReferenceBand';
import { ChartReferenceBandTag } from './ChartReferenceBandTag';
import styles from '@orvain/styles/components/ChartReference/ChartReference.module.css';

/** A single `line` at `value`, or a `band` from `from` to `to`. */
export type ChartReferenceKind = 'line' | 'band';

/**
 * Which axis the position is on: `value` (a target, an average, a normal
 * range) or `category` (a category index: today, a forecast zone).
 */
export type ChartReferenceAxis = 'value' | 'category';

export interface ChartReferenceProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color'> {
  /** Line position: a value, or a category index on the `category` axis. */
  value?: number;
  /** Band start (value or category index). */
  from?: number;
  /** Band end (value or category index). */
  to?: number;
  /** Axis of the position (default `value`). */
  axis?: ChartReferenceAxis;
  /** `line` or `band` (default `band` when `from` / `to` are set, else `line`). */
  kind?: ChartReferenceKind;
  /** Tag text of a line, or the band's corner label. A line without it is a bare rule. */
  label?: string;
  /** Line style (default `dashed`). */
  lineStyle?: AverageLineLineStyle;
  /** Horizontal line: tag at the `start` or above the `end` (default `start`). */
  tagPlacement?: AverageLineTagPlacement;
  /** Band fill over its tint (default `solid`). */
  texture?: ChartTexture;
  /** Colour: the reference `grey` / `brand`, or any chart colour or `var(--…)` paint (default `grey`). */
  color?: AverageLineColor | ChartPaint;
}

/**
 * A reference line (average, target, today) or band (normal range, forecast
 * zone, highlight) placed on the scale of the enclosing `ChartFrame`. Lines
 * are drawn with `AverageLine`; bands are a tinted, optionally textured area.
 */
export const ChartReference = forwardRef<HTMLDivElement, ChartReferenceProps>(
  (
    {
      value,
      from,
      to,
      axis = 'value',
      kind,
      label,
      lineStyle = 'dashed',
      tagPlacement = 'start',
      texture: bandTexture = 'solid',
      color = 'grey',
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const scale = useChartScale() ?? chartScale();
    const type: ChartReferenceKind = kind ?? (from !== undefined || to !== undefined ? 'band' : 'line');
    const valueAxisVertical = scale.orientation === 'vertical';
    const onValue = axis === 'value';
    // A value line in a vertical frame, or a category line in a horizontal one, runs across.
    const across = onValue === valueAxisVertical;
    const a11y = ariaLabel
      ? { role: 'img' as const, 'aria-label': ariaLabel }
      : { 'aria-hidden': true as const };

    if (type === 'band') {
      const lo = from ?? (onValue ? scale.min : 0);
      const hi = to ?? (onValue ? scale.max : Math.max(0, scale.count - 1));
      const [start, end] = onValue
        ? [scale.toRatio(Math.min(lo, hi)), scale.toRatio(Math.max(lo, hi))]
        : scale.categorySpan(lo, hi);
      return (
        <ChartReferenceBand
          ref={ref}
          {...a11y}
          from={start}
          to={end}
          // In a horizontal frame the value axis runs along x: the band spans columns.
          columns={onValue !== valueAxisVertical}
          texture={bandTexture}
          color={color === 'brand' ? 'blue' : color}
          className={className}
          style={style}
          {...rest}
        >
          {label ? <ChartReferenceBandTag label={label} color={color === 'brand' ? 'blue' : color} /> : null}
        </ChartReferenceBand>
      );
    }

    const at = onValue ? scale.toRatio(value ?? scale.min) : scale.categoryRatio(value ?? 0);
    return (
      <div
        ref={ref}
        {...a11y}
        className={clsx(
          styles.root,
          styles.line,
          across ? (onValue ? styles.across : styles.acrossFromTop) : styles.down,
          className,
        )}
        style={{ '--ref-at': String(at), ...style } as CSSProperties}
        {...rest}
      >
        <AverageLine
          label={label ?? ''}
          tag={Boolean(label)}
          color={color}
          lineStyle={lineStyle}
          orientation={across ? 'horizontal' : 'vertical'}
          tagPlacement={tagPlacement}
        />
      </div>
    );
  },
);

ChartReference.displayName = 'ChartReference';
