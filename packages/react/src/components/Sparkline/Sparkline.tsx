import { forwardRef, useMemo, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react';
import { clsx } from 'clsx';
import { chartConstants, chartFillVars, chartScale, enCommon, type ChartPaint } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { ChartTooltip } from '../ChartTooltip';
import { cssLength } from '../../internal/cssLength';
import { ChartLine } from '../ChartLine';
import { ChartBarSegment } from '../ChartBarSegment';
import { ChartReference } from '../ChartReference';
import { ChartScaleContext } from '../ChartFrame/chartScale';
import { ChartFrameState, type ChartFrameStateName } from '../ChartFrame/ChartFrameState';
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
  /** Width: px as a number, or a CSS length such as a layout token (default: the container's width). */
  width?: number | string;
  /** Height: px as a number, or a CSS length such as a layout token (default: the container's height, at least 24px). A CSS length is a strip: its loading, empty and error state is one line. */
  height?: number | string;
  /** `bars` only: the bars lit in the series colour; the rest stay a faint
   *  ghost (e.g. the paydays in a month). Overrides `highlight`. */
  lit?: number[];
  /** Line and area: a dotted hairline at the level of the first value (the open of a price line). Default off. */
  baseline?: boolean;
  /** `bars` with a `var(--…)` paint only: how strong the pale bars are, 0 to 1 (default: 0.35 beside a
   *  highlight, 0.08 beside `lit` bars). A chart colour (`blue`, `purple`, `green`, `grey`) uses the soft
   *  shade steps instead and ignores it. */
  ghost?: number;
  /** `bars` with a `var(--…)` paint only: the grey base under every pale bar (default true). */
  track?: boolean;
  /** Smallest height in px (default 24). Lower it with `height` for a strip inside a line of text. */
  minHeight?: number;
  /** The point or bar under the pointer (or keyboard), or `null` when it leaves, so a caption can read it out. */
  onActiveChange?: (index: number | null) => void;
  /**
   * Reading on hover and keyboard (default false). Line and area: a Crosshair hairline, the hover Point
   * and a tooltip; bars: the bar stays, the others dim, and a tooltip. Tab to it, then the arrow keys,
   * Home and End move. Give it an `aria-label`.
   */
  interactive?: boolean;
  /** `interactive`: the tooltip title of each point ("Week 3"). */
  labels?: string[];
  /** `interactive`: the name in the tooltip row (default "Value"). */
  seriesLabel?: string;
  /** `interactive`: how a value reads in the tooltip (default: the number, localised). */
  format?: (value: number) => string;
  /**
   * `ready` draws the data (default). `loading` shows a DS Skeleton, `empty` a compact EmptyState and
   * `error` a compact ErrorState (with a retry button when `onRetry` is set), in the size of the strip.
   */
  state?: ChartFrameStateName;
  /** `empty`: the heading (default "No data"). */
  emptyTitle?: string | undefined;
  /** `empty`: the line under the heading. */
  emptyText?: string | undefined;
  /** `error`: the heading (default "Couldn't load"). */
  errorTitle?: string | undefined;
  /** `error`: the line under the heading. */
  errorText?: string | undefined;
  /** `error`: shows a neutral "Retry" pill that calls this. */
  onRetry?: () => void;
}

/** Chart colours with soft shade steps (`chart.heat.<colour>.1–4`, shared with the Heatmap Table). */
const SHADED = new Set(['blue', 'purple', 'green', 'grey']);
const shade = (color: string, step: 1 | 2 | 3) => `var(--orvain-chart-heat-${color}-${step})` as ChartPaint;
/** A loss bar: the soft grey steps, never red (it reads by sitting under the axis). */
const loss = (step: 1 | 2) => shade('grey', step);

/**
 * A tiny trend line, area or bar strip, drawn with the chart pieces: a 2px
 * line with round caps, a flat soft area tint, one ringed Point, round bars in
 * soft shade steps, and win and loss as round bars above and below a hairline.
 *
 * No axes; for a figure card or a table cell. Decorative (`aria-hidden`)
 * unless named with `aria-label`; `interactive` adds the chart hover reading.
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
      interactive = false,
      labels,
      seriesLabel,
      format,
      state = 'ready',
      emptyTitle,
      emptyText,
      errorTitle,
      errorText,
      onRetry,
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const finite = data.filter((v) => Number.isFinite(v));
    const bars = type === 'bars';
    // Win and loss: bars with a negative value stand on a hairline axis, wins above, losses below in soft grey.
    const split = bars && finite.some((v) => v < 0);
    const reach = Math.max(1e-9, ...finite.map((v) => Math.abs(v)));
    const lo = split ? -reach : (min ?? (finite.length ? Math.min(bars ? 0 : Infinity, ...finite) : 0));
    let hi = split ? reach : (max ?? (finite.length ? Math.max(...finite) : 1));
    if (!(hi > lo)) hi = lo + 1;
    const ratio = (v: number) => (Number.isFinite(v) ? Math.min(Math.max((v - lo) / (hi - lo), 0), 1) : 0);
    const lastIndex = data.reduce((last, v, i) => (Number.isFinite(v) ? i : last), -1);
    const [active, setActive] = useState<number | null>(null);
    const reads = interactive && state === 'ready' && type !== 'string' && data.length > 0;
    const point = (i: number | null) => {
      if (i === active) return;
      setActive(i);
      onActiveChange?.(i);
    };
    const onMove = (e: PointerEvent<HTMLDivElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      if (!r.width || !data.length) return;
      const x = (e.clientX - r.left) / r.width;
      point(Math.min(data.length - 1, Math.max(0, bars ? Math.floor(x * data.length) : Math.round(x * (data.length - 1)))));
    };
    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
      const from = active ?? lastIndex;
      const to =
        e.key === 'ArrowRight' ? from + 1 : e.key === 'ArrowLeft' ? from - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? data.length - 1 : null;
      if (to === null) return;
      e.preventDefault();
      point(Math.min(data.length - 1, Math.max(0, to)));
    };
    const tracking = reads || (bars && !!onActiveChange);
    const handlers = tracking
      ? {
          onPointerMove: onMove,
          onPointerLeave: (e: PointerEvent<HTMLDivElement>) => {
            if (document.activeElement !== e.currentTarget) point(null);
          },
          ...(reads
            ? { tabIndex: 0, onKeyDown: onKey, onFocus: () => point(active ?? lastIndex), onBlur: () => point(null) }
            : undefined),
        }
      : undefined;
    // The line's own scale (lo to hi, points on the edges): the line, the dot and the reference lines share it.
    const scale = useMemo(
      () => chartScale({ min: lo, max: hi, count: data.length, placement: 'edge' }),
      [lo, hi, data.length],
    );
    const mean = finite.length ? finite.reduce((sum, v) => sum + v, 0) / finite.length : 0;
    const mark =
      highlight === 'last' ? lastIndex : typeof highlight === 'number' && Number.isFinite(data[highlight]) ? highlight : -1;
    const shaded = typeof color === 'string' && SHADED.has(color);
    const values = data.map((v) => (Number.isFinite(v) ? v : null));

    // The tooltip: tooltip B (header band with the point's label and its change, one key row).
    const at = active !== null && Number.isFinite(data[active]) ? active : null;
    const read = (v: number) => (format ? format(v) : v.toLocaleString());
    const prev = at !== null && at > 0 ? data[at - 1] : undefined;
    const change = !split && at !== null && prev !== undefined && Number.isFinite(prev) && prev !== 0 ? Math.round((data[at]! / prev - 1) * 100) : null;
    const tip =
      reads && at !== null ? (
        <span
          className={styles.anchor}
          style={{
            insetInlineStart: bars ? `${((at + 0.5) / data.length) * 100}%` : `${data.length > 1 ? (at / (data.length - 1)) * 100 : 50}%`,
            insetBlockStart: bars ? '0%' : `${(1 - ratio(data[at]!)) * 100}%`,
          }}
        >
          <ChartTooltip
            floating
            title={labels?.[at]}
            badge={change !== null ? { label: `${change >= 0 ? '+' : '−'}${Math.abs(change)}%`, intent: change >= 0 ? 'success' : 'warning' } : undefined}
            items={[{ label: seriesLabel ?? t('common.value'), value: read(data[at]!), color: split && data[at]! < 0 ? 'grey' : color }]}
          />
        </span>
      ) : null;

    return (
      <div
        ref={ref}
        role={ariaLabel ? 'img' : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel || state !== 'ready' ? undefined : true}
        data-type={type}
        data-active={at !== null ? '' : undefined}
        className={clsx(styles.root, reads && styles.interactive, className)}
        style={
          {
            ...chartFillVars(color),
            ...(width !== undefined ? { inlineSize: width } : undefined),
            ...(height !== undefined ? { blockSize: height } : undefined),
            ...(minHeight !== undefined ? { minBlockSize: minHeight } : undefined),
            ...(height !== undefined && state !== 'ready' ? { '--chart-state-h': cssLength(height) } : undefined),
            ...style,
          } as CSSProperties
        }
        {...(state === 'ready' && type !== 'string' ? handlers : undefined)}
        {...rest}
      >
        {state !== 'ready' ? (
          <ChartFrameState
            state={state}
            shape="thin"
            dense={state === 'loading' || typeof height === 'string' || (height ?? 0) < chartConstants.CHART_SIZE.stateRoom}
            emptyTitle={emptyTitle}
            emptyText={emptyText}
            errorTitle={errorTitle}
            errorText={errorText}
            onRetry={state === 'error' ? onRetry : undefined}
          />
        ) : type === 'string' ? (
          <SparklineString start={data[0] ?? 0} end={data[1] ?? 0} />
        ) : bars ? (
          <div
            className={styles.bars}
            data-track={track && !shaded ? undefined : 'none'}
            data-split={split ? '' : undefined}
            style={ghost !== undefined && !shaded ? ({ '--sparkline-ghost': ghost } as CSSProperties) : undefined}
          >
            {data.map((v, i) => {
              const strong = lit ? lit.includes(i) : mark < 0 || i === mark;
              const isLoss = split && v < 0;
              // A chart colour: soft shade steps (strong = step 3, the rest step 1; no highlight = step 2).
              // A loss: the grey steps. A var(--…) paint: the paint, the pale bars at the ghost opacity.
              const fill = isLoss
                ? loss(strong ? 2 : 1)
                : shaded
                  ? shade(color, lit || mark >= 0 ? (strong ? 3 : 1) : 2)
                  : color;
              const theme = isLoss || shaded || strong ? 'solid' : lit ? 'ghost-8' : 'ghost-40';
              return (
                <ChartBarSegment
                  key={i}
                  className={styles.bar}
                  shape="round"
                  color={fill}
                  data-loss={isLoss ? '' : undefined}
                  theme={theme}
                  data-ghost={ghost !== undefined && theme !== 'solid' ? '' : undefined}
                  data-lit={lit?.includes(i) ? '' : undefined}
                  data-active={active === i ? '' : undefined}
                  style={{ blockSize: split ? `calc(${Math.abs(Number.isFinite(v) ? v : 0) / reach} * (50% - var(--orvain-global-spacing-0-5) * 1px))` : `${ratio(v) * 100}%` }}
                />
              );
            })}
          </div>
        ) : (
          <ChartScaleContext.Provider value={scale}>
            {baseline && Number.isFinite(data[0]) ? (
              <ChartReference className={styles.baseline} value={data[0]!} lineStyle="dotted" />
            ) : null}
            {average && finite.length > 1 ? (
              <ChartReference className={styles.average} value={mean} lineStyle="dotted" />
            ) : null}
            {at !== null ? (
              <span className={styles.crosshair} style={{ insetInlineStart: `${data.length > 1 ? (at / (data.length - 1)) * 100 : 50}%` }} />
            ) : null}
            <ChartLine
              values={values}
              curve={curve}
              area={type === 'area'}
              texture="solid"
              areaOpacity={chartConstants.OPACITY.area}
              color={color}
              points={at !== null ? 'none' : highlight === 'last' ? 'last' : mark >= 0 ? mark : 'none'}
              pointStyle="solid"
              className={styles.line}
              style={{ '--chart-color-soft': 'var(--chart-color)' } as CSSProperties}
            />
            {at !== null ? (
              <ChartLine className={styles.hover} values={values} line={false} color={color} points={at} pointStyle="solid" />
            ) : null}
          </ChartScaleContext.Provider>
        )}
        {tip}
      </div>
    );
  },
);

Sparkline.displayName = 'Sparkline';
