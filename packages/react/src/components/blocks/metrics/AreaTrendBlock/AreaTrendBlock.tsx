import { forwardRef, useMemo, useState, type HTMLAttributes } from 'react';
import { iconTrendingUp } from '@orvain/icons';
import { AREA_TREND_DEMO, areaTrendView, metricThousands, enDataMetricBlocks, type AreaTrendPeriod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Chart } from '../../../Chart';
import { MetricComparison, MetricKey, MetricLegend, MetricShell, MetricValue } from '../../../MetricParts';

export interface AreaTrendBlockProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'onChange'> {
  /** Card title (default: "Earnings", translated). */
  title?: string;
  /** One entry per option of the period control; a period with fewer than 12 actual months draws the rest as forecast. */
  periods?: AreaTrendPeriod[];
  /** The option shown first (default: the last). */
  defaultPeriod?: string;
  updated?: string;
  linkLabel?: string;
  onPeriodChange?: (id: string) => void;
  onLinkClick?: () => void;
  /** Swap the body for a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error';
  /** What the empty or error state says (default: a translated message). */
  stateTitle?: string;
  /** A second line under the state message. */
  stateDescription?: string;
  /** The state's action button ("Retry" for an error). */
  stateActionLabel?: string;
  /** Called by the state's action button. */
  onStateAction?: () => void;
}

/** A running level over a year, with what is forecast set apart from what is earned. */
export const AreaTrendBlock = forwardRef<HTMLElement, AreaTrendBlockProps>(
  ({ title: titleProp, periods = AREA_TREND_DEMO, defaultPeriod, updated: updatedProp, linkLabel: linkProp, onPeriodChange, onLinkClick, ...rest }, ref) => {
    const t = useMessages(enDataMetricBlocks);
    const title = titleProp ?? t('data.metricBlocks.areaTitle');
    const updated = updatedProp ?? t('data.metricBlocks.areaUpdated');
    const linkLabel = linkProp ?? t('data.metricBlocks.areaLink');
    const [period, setPeriod] = useState(defaultPeriod ?? periods[periods.length - 1]!.id);
    const current = periods.find((p) => p.id === period) ?? periods[0]!;
    const v = useMemo(() => areaTrendView(current), [current]);
    const partial = current.actual < 12;
    return (
      <MetricShell
        ref={ref}
        title={title}
        icon={iconTrendingUp}
        periods={{
          label: title,
          options: periods.map((p) => ({ value: p.id, label: p.label })),
          value: period,
          onValueChange: (id) => {
            setPeriod(id);
            onPeriodChange?.(id);
          },
        }}
        footerProps={{ updated, linkLabel, onLinkClick: () => onLinkClick?.() }}
        {...rest}
      >
        <MetricKey value={<MetricValue value={v.earned.toFixed(1)} currency="$" unit="k" />} comparison={<MetricComparison change={v.change}>{t('data.metricBlocks.vs', { what: current.against })}</MetricComparison>} facts={[
            { label: t('data.metricBlocks.period'), value: v.range },
            { label: t('data.metricBlocks.bestMonth'), value: v.best },
            partial ? { label: t('data.metricBlocks.forecastYear'), value: metricThousands(v.forecastTotal) } : { label: t('data.metricBlocks.monthlyAverage'), value: metricThousands(v.forecastTotal / 12) },
          ]} />
        <Chart accent="blue" kind="line" height="var(--orvain-metrics-layout-area-trend-chart-height)" data={v.chart} summary={v.summary} legend={false} />
        <MetricLegend
          inline
          items={[
            { key: 'earned', label: t('data.metricBlocks.earned'), value: metricThousands(v.earned), texture: 'hatch', tone: 'blue' },
            ...(partial ? [{ key: 'forecast', label: v.forecastLabel, value: metricThousands(v.forecastRest), texture: 'dash' as const, tone: 'blue' as const }] : []),
          ]}
        />
      </MetricShell>
    );
  },
);
AreaTrendBlock.displayName = 'AreaTrendBlock';
