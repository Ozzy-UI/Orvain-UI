import type { ChartAccent, ChartData, ChartKind } from '@orvain/utils';

export type { ChartKind, ChartAccent } from '@orvain/utils';

export type ChartStateName = 'ready' | 'loading' | 'empty' | 'error';

export interface ChartProps<K extends ChartKind = ChartKind> {
  /** Which chart to draw (`vertical-bar`, `lollipop`, `waterfall`, …). */
  kind: K;
  /** The values to draw. Omit to draw the chart's sample data. */
  data?: ChartData<K> | undefined;
  /** A variant of the chart, e.g. `s` (stacked) for the grouped bar (default: the first). */
  variant?: string | undefined;
  /** The chart's one accent colour (default: the chart's own). */
  accent?: ChartAccent | undefined;
  /** Plain-language summary: the chart's accessible name. Sample data has its own. */
  summary?: string | undefined;
  /** Show the legend under the plot; entries with a series also hide and show it (default true). */
  legend?: boolean;
  /** Fixed width in px (default: the container's width). */
  width?: number | undefined;
  /** Fixed height: px as a number, or a CSS length such as a layout token (`var(--orvain-metrics-layout-area-trend-chart-height)`), read in px where the chart sits (default: from the width, at least 220px). */
  height?: number | string | undefined;
  /** `loading` draws a skeleton shaped like the chart, `empty` and `error` replace it with a message, all at the chart's own size (default `ready`). */
  state?: ChartStateName | undefined;
  /** Title of the `empty` state (default: no data). */
  emptyTitle?: string | undefined;
  /** Second line of the `empty` state. */
  emptyText?: string | undefined;
  /** Title of the `error` state (default: something went wrong). */
  errorTitle?: string | undefined;
  /** Second line of the `error` state. */
  errorText?: string | undefined;
}
