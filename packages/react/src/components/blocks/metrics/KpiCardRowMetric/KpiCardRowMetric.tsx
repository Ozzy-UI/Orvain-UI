import { useState } from 'react';
import { iconClock, iconDollar, iconRepeat, iconUsers } from '@orvain/icons';
import type { IconDefinition } from '@orvain/icons';
import { KPI_PERIODS, kpiFigures, minutesAndSeconds, type KpiFigure, type KpiPeriod } from '@orvain/utils';
import { Chart } from '../../../Chart';
import { MetricComparison, MetricPeriod, MetricShell, MetricValue, type MetricAccent } from '../../../MetricParts';
import styles from '@orvain/styles/components/blocks/metrics/MetricBlocks.module.css';

export interface KpiCardRowMetricProps {
  /** Names the shared period control for assistive tech. */
  label?: string;
  defaultPeriod?: KpiPeriod;
  onPeriodChange?: (period: KpiPeriod) => void;
  /** The four figures for a period; the default is a small shop. */
  figures?: (period: KpiPeriod) => KpiFigure[];
}

const LOOK: Record<string, { icon: IconDefinition; accent: MetricAccent }> = {
  revenue: { icon: iconDollar, accent: 'blue' },
  users: { icon: iconUsers, accent: 'purple' },
  churn: { icon: iconRepeat, accent: 'orange' },
  session: { icon: iconClock, accent: 'green' },
};

/** Four headline numbers over the same period, side by side; one control changes all four. */
export function KpiCardRowMetric({ label = 'Period for all four cards', defaultPeriod = '30d', onPeriodChange, figures = kpiFigures }: KpiCardRowMetricProps) { // sample-text
  const [period, setPeriod] = useState<KpiPeriod>(defaultPeriod);
  const vs = KPI_PERIODS.find((p) => p.value === period)!.vs;
  return (
    <div className={styles.kpiBlock}>
      <div className={styles.kpiBar}>
        <MetricPeriod label={label} options={KPI_PERIODS.map(({ value, label: l }) => ({ value, label: l }))} value={period} onValueChange={(v) => { setPeriod(v as KpiPeriod); onPeriodChange?.(v as KpiPeriod); }} />
      </div>
      <div className={styles.kpiGrid}>
        {figures(period).map((f) => {
          const look = LOOK[f.key] ?? { icon: iconDollar, accent: 'blue' as const };
          return (
            <MetricShell key={f.key} slim title={f.title} icon={look.icon} accent={look.accent}>
              <div className={styles.valueStack}>
                {f.key === 'session' ? <MetricValue value={minutesAndSeconds(Number(f.value))} size="md" label={`${f.value} seconds`} /> : <MetricValue value={f.value} {...(f.unit ? { unit: f.unit } : {})} {...(f.currency ? { currency: f.currency } : {})} size="md" roll={typeof f.value === 'number'} />}
                <MetricComparison change={f.change} {...(f.invert ? { invert: true } : {})} {...(f.absolute ? { absolute: f.absolute } : {})}>{vs}</MetricComparison>
              </div>
              {f.chart.kind === 'slot-ticks' ? <Chart kind="slot-ticks" accent={look.accent} legend={false} data={f.chart.data} /> : f.chart.kind === 'slot-line' ? <Chart kind="slot-line" accent={look.accent} legend={false} data={f.chart.data} /> : <Chart kind="slot-meter" accent={look.accent} legend={false} data={f.chart.data} />}
            </MetricShell>
          );
        })}
      </div>
    </div>
  );
}
