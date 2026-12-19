import { forwardRef, useState, type HTMLAttributes, type Ref } from 'react';
import { iconClock, iconDollar, iconRepeat, iconUsers } from '@orvain/icons';
import type { IconDefinition } from '@orvain/icons';
import { KPI_PERIODS, enDataKpiMetricBlocks, kpiFigures, minutesAndSeconds, type KpiFigure, type KpiPeriod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Chart } from '../../../Chart';
import { MetricComparison, MetricPeriod, MetricShell, MetricTile, MetricValue } from '../../../MetricParts';
import type { MetricBlockStateProps } from '../types';
import styles from '@orvain/styles/components/blocks/metrics/MetricBlocks.module.css';

export interface KpiCardRowMetricProps extends MetricBlockStateProps, Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Names the shared period control for assistive tech (default: translated). */
  label?: string;
  defaultPeriod?: KpiPeriod;
  onPeriodChange?: (period: KpiPeriod) => void;
  /** The four figures for a period; the default is a small shop. */
  figures?: (period: KpiPeriod) => KpiFigure[];
}

const ICON: Record<string, IconDefinition> = { revenue: iconDollar, users: iconUsers, churn: iconRepeat, session: iconClock };

/** Four headline numbers over the same period, side by side; one control changes all four. A `state` swaps the row for one loading, empty or error card. */
export const KpiCardRowMetric = forwardRef<HTMLElement, KpiCardRowMetricProps>(
  ({ label: labelProp, defaultPeriod = '30d', onPeriodChange, figures = kpiFigures, state, stateTitle, stateDescription, stateActionLabel, onStateAction, ...rest }, ref) => {
    const t = useMessages(enDataKpiMetricBlocks);
    const label = labelProp ?? t('data.kpiMetricBlocks.kpiRowLabel');
    const [period, setPeriod] = useState<KpiPeriod>(defaultPeriod);
    const vs = KPI_PERIODS.find((p) => p.value === period)!.vs;
    if (state) {
      return (
        <MetricShell ref={ref} title={t('data.kpiMetricBlocks.kpiRowTitle')} state={state} stateTitle={stateTitle} stateDescription={stateDescription} stateActionLabel={stateActionLabel} onStateAction={onStateAction} {...rest} />
      );
    }
    return (
      <div ref={ref as Ref<HTMLDivElement>} className={styles.kpiBlock} {...(rest as HTMLAttributes<HTMLDivElement>)}>
        <div className={styles.kpiBar}>
          <MetricPeriod label={label} options={KPI_PERIODS.map(({ value, label: l }) => ({ value, label: l }))} value={period} onValueChange={(v) => { setPeriod(v as KpiPeriod); onPeriodChange?.(v as KpiPeriod); }} />
        </div>
        <div className={styles.kpiGrid}>
          {figures(period).map((f) => (
            <MetricTile
              key={f.key}
              title={f.title}
              icon={ICON[f.key] ?? iconDollar}
              value={
                f.key === 'session' ? (
                  <MetricValue value={minutesAndSeconds(Number(f.value))} size="md" label={t('data.kpiMetricBlocks.kpiRowSeconds', { count: f.value })} />
                ) : (
                  <MetricValue value={f.value} {...(f.unit ? { unit: f.unit } : {})} {...(f.currency ? { currency: f.currency } : {})} size="md" roll={typeof f.value === 'number'} />
                )
              }
              comparison={<MetricComparison change={f.change} {...(f.invert ? { invert: true } : {})} {...(f.absolute ? { absolute: f.absolute } : {})}>{vs}</MetricComparison>}
              chart={f.chart.kind === 'slot-ticks' ? <Chart accent="blue" kind="slot-ticks" legend={false} data={f.chart.data} /> : f.chart.kind === 'slot-line' ? <Chart accent="blue" kind="slot-line" legend={false} data={f.chart.data} /> : <Chart accent="blue" kind="slot-meter" legend={false} data={f.chart.data} />}
            />
          ))}
        </div>
      </div>
    );
  },
);
KpiCardRowMetric.displayName = 'KpiCardRowMetric';
