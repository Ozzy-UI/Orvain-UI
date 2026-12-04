import { forwardRef, useMemo, useState, type HTMLAttributes } from 'react';
import { iconTrendingUp } from '@orvain/icons';
import { AREA_TREND_DEMO, areaTrendView, enDataMetricBlocks, type AreaTrendPeriod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Chart } from '../../../Chart';
import { MetricComparison, MetricFooter, MetricLegend, MetricMeta, MetricPeriod, MetricShell, MetricValue } from '../../../MetricParts';
import styles from '@orvain/styles/components/blocks/metrics/MetricBlocks.module.css';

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
        period={
          <MetricPeriod
            label={title}
            options={periods.map((p) => ({ value: p.id, label: p.label }))}
            value={period}
            onValueChange={(id) => {
              setPeriod(id);
              onPeriodChange?.(id);
            }}
          />
        }
        footer={<MetricFooter updated={updated} linkLabel={linkLabel} onLinkClick={() => onLinkClick?.()} />}
        {...rest}
      >
        <div className={styles.key}>
          <MetricValue value={v.earned.toFixed(1)} currency="$" unit="k" />
          <MetricComparison change={v.change}>{t('data.metricBlocks.vs', { what: current.against })}</MetricComparison>
        </div>
        <MetricMeta
          items={[
            { label: v.range },
            { label: t('data.metricBlocks.bestMonth'), value: v.best },
            partial ? { label: t('data.metricBlocks.forecastYear'), value: `$${v.forecastTotal.toFixed(1)}k` } : { label: t('data.metricBlocks.monthlyAverage'), value: `$${(v.forecastTotal / 12).toFixed(1)}k` },
          ]}
        />
        <Chart kind="line" height={210} data={v.chart} summary={v.summary} legend={false} />
        <MetricLegend
          inline
          items={[
            { key: 'earned', label: t('data.metricBlocks.earned'), value: `$${v.earned.toFixed(1)}k`, texture: 'hatch', tone: 'blue' },
            ...(partial ? [{ key: 'forecast', label: v.forecastLabel, value: `$${v.forecastRest.toFixed(1)}k`, texture: 'dash' as const, tone: 'blue' as const }] : []),
          ]}
        />
      </MetricShell>
    );
  },
);
AreaTrendBlock.displayName = 'AreaTrendBlock';
