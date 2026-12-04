import { ChartKit } from './kit';
import { comparisonCharts } from './comparison';
import { trendCharts } from './trends';
import { trendCharts2 } from './trends2';
import { slotCharts } from './slots';
import { distributionCharts } from './distribution';
import { flowCharts } from './flow';
import { timeCharts } from './time';
import { mapCharts } from './maps';
import { partsCharts } from './parts';
import { metricCharts } from './metrics';
import { kpiCharts } from './kpi';
import type { ChartSpec } from './spec';
import type { ChartFilters, ChartLegendEntry, ChartScene, ChartTable } from './scene';

export * from './scene';
export * from './kit';
export * from './spec';
export * from './comparison';
export * from './trends';
export * from './trends2';
export * from './brush';
export * from './slots';
export { distributionCharts } from './distribution';
export type { HistogramData, BoxplotData, ViolinData, BeeswarmData, RidgelineData, ScatterData, BubbleData, HeatmapData, CalendarData, CorrelationData, RadarData, ParallelData } from './distribution';
export * from './flow';
export * from './time';
export * from './maps';
export * from './parts';
export * from './kpi';
export * from './metrics';

const NONE: ReadonlySet<string> = new Set();

/** Every chart in the library, by kind. */
export const chartSpecs = { ...comparisonCharts, ...trendCharts, ...trendCharts2, ...slotCharts, ...distributionCharts, ...flowCharts, ...timeCharts, ...mapCharts, ...partsCharts, ...metricCharts, ...kpiCharts } as const;

export type ChartKind = keyof typeof chartSpecs;

type SpecOf<K extends ChartKind> = (typeof chartSpecs)[K];
/** The data a chart kind draws. */
export type ChartData<K extends ChartKind> = SpecOf<K>['demo'];

export interface ChartModel {
  scene: ChartScene;
  legend: ChartLegendEntry[];
  table: ChartTable;
  summary: string;
  variant: string;
  accent: ChartSpec['accent'];
}

/** The scene, legend, hidden table and accessible summary for a chart at a width. */
export function buildChart<K extends ChartKind>(
  kind: K,
  o: { uid: string; width: number; height?: number | undefined; variant?: string | undefined; folded?: ReadonlySet<string> | undefined; data?: ChartData<K> | undefined; summary?: string | undefined; window?: readonly [number, number] | undefined; filters?: ChartFilters | undefined },
): ChartModel {
  const spec = chartSpecs[kind] as unknown as ChartSpec<unknown>;
  const data = o.data ?? spec.demo;
  const variant = o.variant && spec.variants?.some(([v]) => v === o.variant) ? o.variant : (spec.variants?.[0]?.[0] ?? '');
  const min = typeof spec.minWidth === 'function' ? spec.minWidth(data) : (spec.minWidth ?? 0);
  const w = Math.max(160, Math.floor(o.width), min);
  const h = o.height ?? spec.height(w, data);
  const kit = new ChartKit(o.uid, w, h);
  spec.build(kit, { w, h, variant, data, window: o.window, filters: o.filters ?? {}, folded: o.folded ?? NONE });
  const table = spec.table(data);
  return {
    scene: kit.scene(),
    legend: spec.legend?.(variant, data, w) ?? [],
    table,
    summary: o.summary ?? (data === spec.demo ? spec.summary : `${table.caption}.`),
    variant,
    accent: spec.accent,
  };
}
export * from './view';
