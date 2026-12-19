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

// Public surface: the scene model, the node view, the brush maths and the data types of each chart.
// The scene builders, their spec constants and the kit stay inside the engine (`chartSpecs` is the entry point).
export * from './scene';
export * from './view';
export * from './brush';
export type * from './kit';
export type * from './pieces';
export type * from './spec';
export type * from './comparison';
export type * from './trends';
export type * from './trends2';
export type * from './slots';
export type * from './distribution';
export type * from './flow';
export type * from './time';
export type * from './maps';
export type * from './parts';
export type * from './kpi';
export type * from './metrics';
/** Strokes, dots, radii, opacities, dash, patterns and delays of the engine, tied to the chart tokens. */
export * as chartConstants from './constants';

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
  const variant = o.variant && spec.variants?.some(([v]) => v === o.variant) ? o.variant : (spec.variants?.[0]?.[0] ?? '');
  const alt = o.data === undefined ? spec.variantDemos?.[variant] : undefined;
  const data = o.data ?? alt?.data ?? spec.demo;
  const min = typeof spec.minWidth === 'function' ? spec.minWidth(data) : (spec.minWidth ?? 0);
  const w = Math.max(160, Math.floor(o.width), min);
  const h = o.height ?? spec.height(w, data, variant);
  const kit = new ChartKit(o.uid, w, h);
  spec.build(kit, { w, h, variant, data, window: o.window, filters: o.filters ?? {}, folded: o.folded ?? NONE });
  const table = spec.table(data);
  return {
    scene: kit.scene(),
    legend: spec.legend?.(variant, data, w) ?? [],
    table,
    summary: o.summary ?? (data === spec.demo ? spec.summary : alt && data === alt.data ? alt.summary : `${table.caption}.`),
    variant,
    accent: spec.accent,
  };
}
export * from './view';
