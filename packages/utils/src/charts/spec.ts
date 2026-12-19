import { CHART_SIZE } from './constants';
import type { ChartKit } from './kit';
import type { ChartFilters, ChartLegendEntry, ChartTable } from './scene';

export type ChartAccent = 'blue' | 'purple' | 'orange' | 'green' | 'red';

export interface ChartBuildContext<D> {
  w: number;
  h: number;
  variant: string;
  data: D;
  /** Brush charts: the visible window, [from, to) in items. */
  window?: readonly [number, number] | undefined;
  /** Ranges set on brushable axes. */
  filters: ChartFilters;
  /** Keys of the marks the viewer has folded (marks with a `toggle` key). */
  folded: ReadonlySet<string>;
}

export interface ChartSpec<D = unknown> {
  id: string;
  name: string;
  /** One line: when to use the chart. */
  use: string;
  /** The chart's one accent (series colour of the focused mark). */
  accent: ChartAccent;
  /** Switchable variants as [key, label]. The first is the default. */
  variants?: readonly (readonly [string, string])[];
  /** Plain-language summary of the demo data (the chart's accessible name). */
  summary: string;
  /** Sample data and summary of a variant that draws other data than the default one (e.g. a multi-line series). Unlisted variants use `demo`. */
  variantDemos?: Readonly<Record<string, { data: D; summary: string }>>;
  /** Height in px for a width. */
  height: (w: number, data: D, variant: string) => number;
  legend?: (variant: string, data: D, width: number) => ChartLegendEntry[];
  /** Charts wider than their container scroll inside it: the narrowest drawing in px. */
  minWidth?: number | ((data: D) => number);
  table: (data: D) => ChartTable;
  build: (kit: ChartKit, ctx: ChartBuildContext<D>) => void;
  demo: D;
}

export const aspect = (a: number) => (w: number) => Math.max(CHART_SIZE.minHeight, Math.round(w * a));
