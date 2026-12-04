import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import type { ChartPaint } from '@orvain/utils';
import { clsx } from 'clsx';
import { LegendItem } from '../LegendItem';
import type { LegendMarkerType } from '../LegendMarker';
import type { MetricAccent } from './accent';
import { narrowDashes } from './narrowDashes';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export type MetricLegendTexture = 'dot' | 'solid' | 'hatch' | 'tick' | 'dots' | 'dash';
export interface MetricLegendItem {
  key: string;
  label: string;
  /** Right-aligned value ("842 GB"). */
  value?: string | undefined;
  /** Muted share ("59%"). */
  share?: string | undefined;
  /** Swatch colour (default `neutral`). */
  tone?: MetricAccent | 'neutral';
  /** Swatch texture: a dot for a solid series, the texture itself for hatch, tick and dot fills. */
  texture?: MetricLegendTexture;
  /** A grey: the ink colour at this opacity (0 to 1), for a dot swatch. */
  shade?: number | undefined;
}
export interface MetricLegendProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children' | 'hidden'> {
  items: MetricLegendItem[];
  /** Keys of the hidden series; with `onToggle` the rows become buttons. */
  hidden?: ReadonlySet<string> | undefined;
  onToggle?: ((key: string) => void) | undefined;
  /** Lay the rows out side by side instead of as a table. */
  inline?: boolean;
}
const TONE_PAINT: Record<MetricAccent | 'neutral', ChartPaint> = {
  blue: 'var(--orvain-chart-canvas-series-blue)',
  purple: 'var(--orvain-chart-canvas-series-purple)',
  orange: 'var(--orvain-chart-canvas-series-orange)',
  green: 'var(--orvain-chart-canvas-series-green)',
  red: 'var(--orvain-chart-canvas-series-red)',
  neutral: 'var(--orvain-chart-canvas-texture-strong)',
};
const TEXTURE_MARKER: Record<MetricLegendTexture, LegendMarkerType> = {
  dot: 'flat-dot',
  solid: 'flat-box',
  hatch: 'flat-hatch',
  tick: 'flat-tick',
  dots: 'flat-dots',
  dash: 'flat-dash',
};
/** A grey key: the ink colour at the item's `shade`, handed to the marker as a paint. */
const shadeStyle = (shade: number): CSSProperties =>
  ({ '--metric-legend-shade': `color-mix(in srgb, var(--orvain-color-content-primary) ${Math.round(shade * 100)}%, transparent)` }) as CSSProperties;

/** Keys for the series in a slot, with or without values: LegendItem rows. Rows that can hide a series are buttons with `aria-pressed`. */
export const MetricLegend = forwardRef<HTMLUListElement, MetricLegendProps>(({ items, hidden, onToggle, inline, className, ...rest }, ref) => (
  <ul ref={ref} className={clsx(styles.legend, inline && styles.legendInline, className)} {...rest}>
    {items.map((it) => {
      const dot = (it.texture ?? 'dot') === 'dot';
      return (
        <li key={it.key}>
          <LegendItem
            size="xs"
            layout="row"
            label={narrowDashes(it.label)}
            value={it.value}
            share={inline ? undefined : (it.share ?? '')}
            marker={TEXTURE_MARKER[it.texture ?? 'dot']}
            color={dot && it.shade != null ? 'var(--metric-legend-shade)' : TONE_PAINT[it.tone ?? 'neutral']}
            style={dot && it.shade != null ? shadeStyle(it.shade) : undefined}
            pressed={onToggle ? !hidden?.has(it.key) : undefined}
            onPressedChange={onToggle ? () => onToggle(it.key) : undefined}
          />
        </li>
      );
    })}
  </ul>
));
MetricLegend.displayName = 'MetricLegend';
