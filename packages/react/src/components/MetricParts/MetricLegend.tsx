import { forwardRef, type HTMLAttributes } from 'react';
import type { ChartPaint } from '@orvain/utils';
import { clsx } from 'clsx';
import { LegendItem } from '../LegendItem';
import type { LegendMarkerType } from '../LegendMarker';
import type { MetricAccent } from './accent';
import { narrowDashes } from './narrowDashes';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

/** The chart greys, darkest first (`n1` to `n4`): the same steps a pie or ring paints its grey slices in. */
export type MetricLegendGrey = 'n1' | 'n2' | 'n3' | 'n4';
export type MetricLegendTexture = 'dot' | 'hatch' | 'tick' | 'dash';
export interface MetricLegendItem {
  key: string;
  label: string;
  /** Right-aligned value ("842 GB"). */
  value?: string | undefined;
  /** Muted share ("59%"). */
  share?: string | undefined;
  /** Swatch colour (default `neutral`). */
  tone?: MetricAccent | MetricLegendGrey | 'neutral';
  /** Swatch texture: a dot for a solid series, the texture itself for hatch, tick and dash fills. */
  texture?: MetricLegendTexture;
}
export interface MetricLegendProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children' | 'hidden'> {
  items: MetricLegendItem[];
  /** Keys of the hidden series; with `onToggle` the rows become buttons. */
  hidden?: ReadonlySet<string> | undefined;
  onToggle?: ((key: string) => void) | undefined;
  /** Lay the rows out side by side instead of as a table. */
  inline?: boolean;
}
const TONE_PAINT: Record<MetricAccent | MetricLegendGrey | 'neutral', ChartPaint> = {
  blue: 'var(--orvain-chart-canvas-series-blue)',
  purple: 'var(--orvain-chart-canvas-series-purple)',
  orange: 'var(--orvain-chart-canvas-series-orange)',
  green: 'var(--orvain-chart-canvas-series-green)',
  red: 'var(--orvain-chart-canvas-series-red)',
  n1: 'var(--orvain-chart-canvas-neutral-1)',
  n2: 'var(--orvain-chart-canvas-neutral-2)',
  n3: 'var(--orvain-chart-canvas-neutral-3)',
  n4: 'var(--orvain-chart-canvas-neutral-4)',
  neutral: 'var(--orvain-chart-canvas-texture-strong)',
};
const TEXTURE_MARKER: Record<MetricLegendTexture, LegendMarkerType> = {
  dot: 'flat-dot',
  hatch: 'flat-hatch',
  tick: 'flat-tick',
  dash: 'flat-dash',
};
/** Keys for the series in a slot, with or without values: LegendItem rows. Rows that can hide a series are buttons with `aria-pressed`. */
export const MetricLegend = forwardRef<HTMLUListElement, MetricLegendProps>(({ items, hidden, onToggle, inline, className, ...rest }, ref) => (
  <ul ref={ref} className={clsx(styles.legend, inline && styles.legendInline, className)} {...rest}>
    {items.map((it) => {
      return (
        <li key={it.key}>
          <LegendItem
            size="xs"
            layout="row"
            label={narrowDashes(it.label)}
            value={it.value}
            share={inline ? undefined : (it.share ?? '')}
            marker={TEXTURE_MARKER[it.texture ?? 'dot']}
            color={TONE_PAINT[it.tone ?? 'neutral']}
            pressed={onToggle ? !hidden?.has(it.key) : undefined}
            onPressedChange={onToggle ? () => onToggle(it.key) : undefined}
          />
        </li>
      );
    })}
  </ul>
));
MetricLegend.displayName = 'MetricLegend';
