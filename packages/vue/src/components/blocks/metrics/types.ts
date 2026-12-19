import type { CashFlowYear, ForecastMeasure, HourHeatmapView, KpiFigure, KpiPeriod, LatencyView, NoiseRoom, ScoreQuarter, StripFigure, StripPeriod, WeekMeasure } from '@orvain/utils';



/** What every KPI metric block lets you change about its footer. */
export interface MetricBlockFooterProps {
  /** The note at the start of the footer ("Updated 2 min ago", "Sensor A-12 · every 5 s"). */
  text?: string;
  /** One quiet link at the end of the footer; omit to leave it out. */
  linkLabel?: string | undefined;
  href?: string | undefined;
}
/** What every KPI metric block lets you change about its loading, empty and error states (the `stateAction` event fires on the action button). */
export interface MetricBlockStateProps {
  /** Replaces the card body with a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error' | undefined;
  /** State message (empty, error): what is wrong in plain words. */
  stateTitle?: string | undefined;
  /** State second line (empty, error). */
  stateDescription?: string | undefined;
  /** State action label (empty: the fix; error: default "Retry"). */
  stateActionLabel?: string | undefined;
}
export interface HourHeatmapMetricProps extends MetricBlockFooterProps, MetricBlockStateProps {
  title?: string;
  /** One view per period; the first is shown first. */
  views?: HourHeatmapView[];
  defaultView?: string;
}
export interface KpiCardRowMetricProps extends MetricBlockStateProps {
  /** Names the shared period control for assistive tech. */
  label?: string;
  defaultPeriod?: KpiPeriod;
  /** The four figures for a period; the default is a small shop. */
  figures?: (period: KpiPeriod) => KpiFigure[];
}
export interface CashFlowMetricProps extends MetricBlockFooterProps, MetricBlockStateProps {
  title?: string;
  years?: CashFlowYear[];
  defaultYear?: string;
}
export interface WeekComparisonMetricProps extends MetricBlockFooterProps {
  measures?: WeekMeasure[];
  defaultMeasure?: string;
  /** Replaces the body with a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error' | undefined;
  stateTitle?: string | undefined;
  stateDescription?: string | undefined;
  stateActionLabel?: string | undefined;
}
export interface FigureStripMetricProps extends MetricBlockFooterProps, MetricBlockStateProps {
  title?: string;
  defaultPeriod?: StripPeriod;
  figures?: (period: StripPeriod) => StripFigure[];
}
export interface ForecastTargetMetricProps extends MetricBlockFooterProps, MetricBlockStateProps {
  title?: string;
  measures?: ForecastMeasure[];
  defaultMeasure?: string;
}
export interface LatencyMetricProps extends MetricBlockFooterProps {
  title?: string;
  views?: LatencyView[];
  defaultView?: string;
  /** Replaces the body with a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error' | undefined;
  stateTitle?: string | undefined;
  stateDescription?: string | undefined;
  stateActionLabel?: string | undefined;
}
export interface NoiseLevelMetricProps extends MetricBlockFooterProps {
  title?: string;
  rooms?: NoiseRoom[];
  defaultRoom?: string;
  /** Replaces the body with a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error' | undefined;
  stateTitle?: string | undefined;
  stateDescription?: string | undefined;
  stateActionLabel?: string | undefined;
}
export interface ScoreMetricProps extends MetricBlockFooterProps {
  title?: string;
  description?: string;
  quarters?: ScoreQuarter[];
  defaultQuarter?: string;
  /** Replaces the body with a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error' | undefined;
  stateTitle?: string | undefined;
  stateDescription?: string | undefined;
  stateActionLabel?: string | undefined;
}
export type { StripFigure };
