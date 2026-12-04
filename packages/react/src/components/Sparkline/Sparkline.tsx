import { forwardRef, useState, type CSSProperties, type HTMLAttributes, type PointerEvent } from 'react';
import { clsx } from 'clsx';
import { chartFillVars, type ChartPaint } from '@orvain/utils';
import { ChartLine } from '../ChartLine';
import { ChartBarSegment } from '../ChartBarSegment';
import styles from '@orvain/styles/components/Sparkline/Sparkline.module.css';
import { SparklineString } from './SparklineString';

/** `line` (default), `area` (a line over a soft gradient), `bars` (mini
 *  columns) or `string`: one string tied between two voices, `data` being
 *  `[start, end]` levels 0–1 (it vibrates hardest near whoever speaks). */
export type SparklineType = 'line' | 'area' | 'bars' | 'string';
/** The point or bar drawn in the accent: the last one, an index, or none (`null`). */
export type SparklineHighlight = 'last' | number | null;
/** How points are joined: straight segments (default) or plateaus (a count held until it changes). */
export type SparklineCurve = 'linear' | 'step';

export interface SparklineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color'> {
  /** The values, oldest first. */
  data: number[];
  /** Line, area or bars (default `line`). */
  type?: SparklineType;
  /** Line and area: `linear` (default) or `step` (plateaus, for a count such as jobs waiting). */
  curve?: SparklineCurve;
  /**
   * The point (a dot) or bar to stress (default `last`). With bars, the
   * others are drawn lighter; `null` stresses nothing.
   */
  highlight?: SparklineHighlight;
  /** Value at the bottom (default: the smallest value; 0 for bars). */
  min?: number;
  /** Value at the top (default: the largest value). */
  max?: number;
  /** Series colour: a chart colour or a `var(--…)` paint (default `blue`). */
  color?: ChartPaint;
  /** Line and area: a dotted line at the average of the values, behind the trend. */
  average?: boolean;
  /** Width in px (default: the container's width). */
  width?: number;
  /** Height in px (default: the container's height, at least 24px). */
  height?: number;
  /** `bars` only: the bars lit in the series colour; the rest stay a faint
   *  ghost (e.g. the paydays in a month). Overrides `highlight`. */
  lit?: number[];
  /** Line and area: a dotted hairline at the level of the first value (the open of a price line). Default off. */
  baseline?: boolean;
  /** `bars` only: how strong the pale bars are, 0 to 1 (default: 0.4 beside a highlight, 0.08 beside `lit` bars). */
  ghost?: number;
  /** `bars` only: the grey base under every bar (default true). `false` leaves a pale bar as the pale
   *  colour alone, for a strip on a tinted surface. */
  track?: boolean;
  /** Smallest height in px (default 24). Lower it with `height` for a strip inside a line of text. */
  minHeight?: number;
  /** `bars` only: the bar under the pointer (it softens), or `null` when the
   *  pointer leaves, so a caption can read it out. */
  onActiveChange?: (index: number | null) => void;
}

/**
 * A tiny trend line, area or bar strip.
 *
 * No axes; for a figure card or a table cell. Decorative (`aria-hidden`)
 * unless named with `aria-label`.
 */
export const Sparkline = forwardRef<HTMLDivElement, SparklineProps>(
  (
    {
      data,
      type = 'line',
      curve = 'linear',
      highlight = 'last',
      min,
      max,
      color = 'blue',
      average = false,
      width,
      height,
      lit,
      baseline = false,
      ghost,
      track = true,
      minHeight,
      onActiveChange,
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const finite = data.filter((v) => Number.isFinite(v));
    const bars = type === 'bars';
    const lo = min ?? (finite.length ? Math.min(bars ? 0 : Infinity, ...finite) : 0);
    let hi = max ?? (finite.length ? Math.max(...finite) : 1);
    if (!(hi > lo)) hi = lo + 1;
    const ratio = (v: number) => (Number.isFinite(v) ? Math.min(Math.max((v - lo) / (hi - lo), 0), 1) : 0);
    const lastIndex = data.reduce((last, v, i) => (Number.isFinite(v) ? i : last), -1);
    const [active, setActive] = useState<number | null>(null);
    const point = (i: number | null) => {
      if (i === active) return;
      setActive(i);
      onActiveChange?.(i);
    };
    const onBarsMove = (e: PointerEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      if (!r.width || !data.length) return;
      point(Math.min(data.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * data.length))));
    };
    const mean = finite.length ? finite.reduce((sum, v) => sum + v, 0) / finite.length : 0;
    const mark =
      highlight === 'last' ? lastIndex : typeof highlight === 'number' && Number.isFinite(data[highlight]) ? highlight : -1;

    return (
      <div
        ref={ref}
        role={ariaLabel ? 'img' : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        data-type={type}
        className={clsx(styles.root, className)}
        style={
          {
            ...chartFillVars(color),
            ...(width !== undefined ? { inlineSize: width } : undefined),
            ...(height !== undefined ? { blockSize: height } : undefined),
            ...(minHeight !== undefined ? { minBlockSize: minHeight } : undefined),
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        {type === 'string' ? (
          <SparklineString start={data[0] ?? 0} end={data[1] ?? 0} />
        ) : bars ? (
          <div
            className={styles.bars}
            data-track={track ? undefined : 'none'}
            style={ghost !== undefined ? ({ '--sparkline-ghost': ghost } as CSSProperties) : undefined}
            {...(onActiveChange ? { onPointerMove: onBarsMove, onPointerLeave: () => point(null) } : {})}
          >
            {data.map((v, i) => {
              const theme = lit ? (lit.includes(i) ? 'solid' : 'ghost-8') : mark >= 0 && i !== mark ? 'ghost-40' : 'solid';
              return (
                <ChartBarSegment
                  key={i}
                  className={styles.bar}
                  color={color}
                  theme={theme}
                  data-ghost={ghost !== undefined && theme !== 'solid' ? '' : undefined}
                  data-lit={lit?.includes(i) ? '' : undefined}
                  data-active={active === i ? '' : undefined}
                  style={{ blockSize: `${ratio(v) * 100}%` }}
                />
              );
            })}
          </div>
        ) : (
          <>
            {baseline && Number.isFinite(data[0]) ? <span className={styles.baseline} style={{ top: `${(1 - ratio(data[0]!)) * 100}%` }} /> : null}
            {average && finite.length > 1 ? <span className={styles.average} style={{ top: `${(1 - ratio(mean)) * 100}%` }} /> : null}
            <ChartLine
              values={data.map((v) => (Number.isFinite(v) ? v : null))}
              curve={curve}
              area={type === 'area'}
              color={color}
              min={lo}
              max={hi}
            />
            {mark >= 0 ? (
              <span
                className={styles.dot}
                style={{
                  left: `${data.length > 1 ? (mark / (data.length - 1)) * 100 : 50}%`,
                  top: `${(1 - ratio(data[mark]!)) * 100}%`,
                }}
              />
            ) : null}
          </>
        )}
      </div>
    );
  },
);

Sparkline.displayName = 'Sparkline';
