import type { CashFlowYear, ForecastMeasure, HourHeatmapView, KpiFigure, KpiPeriod, LatencyView, NoiseRoom, ScoreQuarter, StripFigure, StripPeriod, WeekMeasure } from '@orvain/utils';



/** What every KPI metric block lets you change about its footer. */
export interface MetricBlockFooterProps {
  /** The note at the start of the footer ("Updated 2 min ago", "Sensor A-12 · every 5 s"). */
  text?: string;
  /** One quiet link at the end of the footer; omit to leave it out. */
  linkLabel?: string | undefined;
  href?: string | undefined;
}
export interface HourHeatmapMetricProps extends MetricBlockFooterProps {
  title?: string;
  /** One view per period; the first is shown first. */
  views?: HourHeatmapView[];
  defaultView?: string;
}
export interface KpiCardRowMetricProps {
  /** Names the shared period control for assistive tech. */
  label?: string;
  defaultPeriod?: KpiPeriod;
  /** The four figures for a period; the default is a small shop. */
  figures?: (period: KpiPeriod) => KpiFigure[];
}
export interface CashFlowMetricProps extends MetricBlockFooterProps {
  title?: string;
  years?: CashFlowYear[];
  defaultYear?: string;
}
export interface WeekComparisonMetricProps extends MetricBlockFooterProps {
  measures?: WeekMeasure[];
  defaultMeasure?: string;
}
export interface FigureStripMetricProps extends MetricBlockFooterProps {
  title?: string;
  defaultPeriod?: StripPeriod;
  figures?: (period: StripPeriod) => StripFigure[];
}
export interface ForecastTargetMetricProps extends MetricBlockFooterProps {
  title?: string;
  measures?: ForecastMeasure[];
  defaultMeasure?: string;
}
export interface LatencyMetricProps extends MetricBlockFooterProps {
  title?: string;
  views?: LatencyView[];
  defaultView?: string;
}
export interface NoiseLevelMetricProps extends MetricBlockFooterProps {
  title?: string;
  rooms?: NoiseRoom[];
  defaultRoom?: string;
}
export interface ScoreMetricProps extends MetricBlockFooterProps {
  title?: string;
  description?: string;
  quarters?: ScoreQuarter[];
  defaultQuarter?: string;
}
export type { StripFigure };
export interface MetricStatsProps {
  /** Label and value pairs, set as a column at the end of the key value's row. */
  items: { label: string; value: string }[];
}
