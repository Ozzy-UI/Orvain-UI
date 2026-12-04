import type { ChartAccent, ChartData, ChartKind } from '@orvain/utils';

export type { ChartKind, ChartAccent } from '@orvain/utils';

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
  /** Fixed height in px (default: from the width, at least 220px). */
  height?: number | undefined;
}
