import { forwardRef, Fragment, useId, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import {
  areaPath,
  chartFillVars,
  chartScale,
  linearLinePath,
  plateauLinePath,
  smoothLinePath,
  type ChartPaint,
  type ChartPoint,
  type ChartTexture,
} from '@orvain/utils';
import { useChartScale } from '../ChartFrame/chartScale';
import { ChartTextureDefs } from '../../internal/ChartTextureDefs';
import textureStyles from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartLine/ChartLine.module.css';

/** How points are joined: Figma's smooth curve (Area Chart v1/v3), straight segments, or plateaus (v2). */
export type ChartLineCurve = 'smooth' | 'linear' | 'step';
/** `dashed` = the Area Chart v1 line (1.5px, 4.8 / 2.9 dashes). */
export type ChartLineStyle = 'solid' | 'dashed';
/** Point nodes: none, on every point, or on the last one. */
export type ChartLinePoints = 'none' | 'all' | 'last';
/**
 * Where the area gradient starts: the series `soft` tint (Area Chart v1/v3)
 * or its `accent` shade (v2), each fading to the surface; or `color`, the
 * series colour fading out at the gradient token opacities (`chart.gradient.*`).
 */
export type ChartLineGradientFrom = 'soft' | 'accent' | 'color';

export interface ChartLineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color'> {
  /** One value per category; `null` leaves a point out. */
  values: (number | null)[];
  /** Series colour or `var(--…)` paint (default `blue`). */
  color?: ChartPaint;
  /** How points are joined (default `smooth`). */
  curve?: ChartLineCurve;
  /** Draw the line (default true). */
  line?: boolean;
  /** Line style (default `solid`). */
  lineStyle?: ChartLineStyle;
  /** Index from which the line is dashed (a forecast); the part before keeps `lineStyle`. */
  dashFrom?: number;
  /** Fill the area under the line (default false). */
  area?: boolean;
  /** Area fill (default `gradient`). */
  texture?: ChartTexture;
  /** Start colour of a `gradient` area (default `soft`). */
  gradientFrom?: ChartLineGradientFrom;
  /** Opacity of the area (default 1). */
  areaOpacity?: number;
  /** Point nodes (default `none`). */
  points?: ChartLinePoints;
  /** Figma v3's soft glow under the line (three drop shadows at 40%, default false). */
  glow?: boolean;
  /** Outside a ChartFrame: the value at the bottom of the plot (default 0). */
  min?: number;
  /** Outside a ChartFrame: the value at the top (default the largest value). */
  max?: number;
}

const VB = 1000;
/* Hatch, stripes and dots are the shared CSS textures, clipped to the area:
   an SVG pattern would stretch with the plot. */
const CSS_TEXTURE: Partial<Record<ChartTexture, string | undefined>> = {
  hatch: textureStyles.hatch,
  stripes: textureStyles.stripes,
  dots: textureStyles.dots,
};
/** Figma v3 line glow: [offset y, blur std-deviation] in px (CSS box of the overlay). */
const GLOW_SHADOWS: [number, number][] = [
  [3, 1.5],
  [6, 4.5],
  [9, 9],
];

/**
 * One line or area series, drawn over a `ChartFrame` plot on the frame's
 * scale (or, alone, on its own 0–max scale). Smooth, straight or stepped,
 * with an optional textured area, a dashed forecast tail and point nodes.
 */
export const ChartLine = forwardRef<HTMLDivElement, ChartLineProps>(
  (
    {
      values,
      color = 'blue',
      curve = 'smooth',
      line = true,
      lineStyle = 'solid',
      dashFrom,
      area = false,
      texture = 'gradient',
      gradientFrom = 'soft',
      areaOpacity = 1,
      points = 'none',
      glow = false,
      min,
      max,
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const uid = useId().replace(/:/g, '');
    const frame = useChartScale();
    const finite = values.filter((v): v is number => v !== null && Number.isFinite(v));
    const scale =
      frame ??
      chartScale({
        min: min ?? 0,
        max: max ?? Math.max(0, ...finite),
        count: values.length,
        placement: 'edge',
      });
    const count = Math.max(scale.count, values.length, 1);
    const edge = scale.placement === 'edge';
    const step = edge ? (count > 1 ? VB / (count - 1) : 0) : VB / count;
    const xOf = (i: number) => (edge ? i * step : (i + 0.5) * step);

    const pts = values.map((v, i) =>
      v === null || !Number.isFinite(v) ? null : { x: xOf(i), y: VB - scale.toRatio(v) * VB },
    );
    const run = pts.filter((p): p is ChartPoint => p !== null);
    const pathOf = (list: ChartPoint[]) =>
      curve === 'step'
        ? plateauLinePath(list, step * 0.5)
        : curve === 'linear'
          ? linearLinePath(list)
          : smoothLinePath(list);
    const full = pathOf(run);
    const areaD = area ? areaPath(full, run, VB) : '';

    // A forecast: the points up to `dashFrom` keep the line style, the rest are dashed.
    const split = dashFrom !== undefined && dashFrom > 0;
    const head = split ? pathOf(pts.slice(0, dashFrom + 1).filter((p): p is ChartPoint => p !== null)) : full;
    const tail = split ? pathOf(pts.slice(dashFrom).filter((p): p is ChartPoint => p !== null)) : '';
    const allDashed = dashFrom === 0 || lineStyle === 'dashed';
    const hasLines = line && Boolean(head || tail);
    const lines = hasLines ? (
      <>
        {head ? <path className={clsx(styles.line, allDashed && styles.dashed)} d={head} /> : null}
        {tail ? <path className={clsx(styles.line, styles.dashed)} d={tail} /> : null}
      </>
    ) : null;

    const fillId = `${uid}-fill`;
    const clipId = `${uid}-clip`;
    const cssTexture = areaD ? CSS_TEXTURE[texture] : undefined;
    const gradientStops =
      gradientFrom === 'color'
        ? {}
        : {
            from: gradientFrom === 'accent' ? 'var(--chart-color-subtle)' : 'var(--chart-color-soft)',
            to: 'var(--orvain-color-surface-light)',
          };

    const lastIndex = pts.reduce((last, p, i) => (p ? i : last), -1);
    const pct = (n: number) => `${(n / VB) * 100}%`;

    return (
      <div
        ref={ref}
        role={ariaLabel ? 'img' : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        className={clsx(styles.root, className)}
        style={{ ...chartFillVars(color), ...style } as CSSProperties}
        {...rest}
      >
        {cssTexture ? (
          <div
            className={clsx(styles.areaFill, cssTexture)}
            style={{ clipPath: `url(#${clipId})`, opacity: areaOpacity }}
          />
        ) : null}
        {areaD || (hasLines && !glow) ? (
          <svg
            className={styles.svg}
            viewBox={`0 0 ${VB} ${VB}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <g>
              {areaD ? (
                <>
                  <defs>
                    {texture === 'gradient' ? (
                      <ChartTextureDefs id={fillId} texture="gradient" {...gradientStops} />
                    ) : null}
                    {cssTexture ? (
                      <clipPath id={clipId} clipPathUnits="objectBoundingBox">
                        <path d={areaD} transform={`scale(${1 / VB})`} />
                      </clipPath>
                    ) : null}
                  </defs>
                  {texture === 'gradient' ? (
                    <path d={areaD} fill={`url(#${fillId})`} fillOpacity={areaOpacity} />
                  ) : texture === 'solid' ? (
                    <path className={styles.areaSolid} d={areaD} fillOpacity={areaOpacity} />
                  ) : null}
                </>
              ) : null}
              {glow ? null : lines}
            </g>
          </svg>
        ) : null}
        {glow && line && full ? (
          <svg
            className={styles.svg}
            viewBox={`0 0 ${VB} ${VB}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
            style={{ filter: `url(#${uid}-glow)` }}
          >
            <defs>
              <filter
                id={`${uid}-glow`}
                x="-5%"
                y="-20%"
                width="110%"
                height="160%"
                colorInterpolationFilters="sRGB"
              >
                {GLOW_SHADOWS.map(([dy, blur], k) => (
                  <Fragment key={k}>
                    <feGaussianBlur in="SourceAlpha" stdDeviation={blur} result={`b${k}`} />
                    <feOffset in={`b${k}`} dy={dy} result={`o${k}`} />
                    <feFlood className={styles.glowFlood} result={`c${k}`} />
                    <feComposite in={`c${k}`} in2={`o${k}`} operator="in" result={`s${k}`} />
                  </Fragment>
                ))}
                <feMerge>
                  <feMergeNode in="s0" />
                  <feMergeNode in="s1" />
                  <feMergeNode in="s2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {lines}
          </svg>
        ) : null}
        {points !== 'none'
          ? pts.map((p, i) =>
              p && (points === 'all' || i === lastIndex) ? (
                <span key={i} className={styles.node} style={{ left: pct(p.x), top: pct(p.y) }} />
              ) : null,
            )
          : null}
      </div>
    );
  },
);

ChartLine.displayName = 'ChartLine';
