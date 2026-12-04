<script setup lang="ts">
import { computed, ref } from 'vue';
import { iconClock, iconDollar, iconRepeat, iconUsers } from '@orvain/icons';
import type { IconDefinition } from '@orvain/icons';
import { KPI_PERIODS, kpiFigures, minutesAndSeconds } from '@orvain/utils';
import Chart from '../../../Chart/Chart.vue';
import { MetricComparison, MetricPeriod, MetricShell, MetricValue } from '../../../MetricParts';
import type { MetricAccent } from '../../../MetricParts';
import type { KpiPeriod } from '@orvain/utils';
import type { KpiCardRowMetricProps } from '../types';
import styles from '@orvain/styles/components/blocks/metrics/MetricBlocks.module.css';

const props = withDefaults(defineProps<KpiCardRowMetricProps>(), { label: 'Period for all four cards', defaultPeriod: '30d', figures: kpiFigures }); // sample-text
const emit = defineEmits<{ (e: 'periodChange', period: KpiPeriod): void }>();
const period = ref<KpiPeriod>(props.defaultPeriod);
const LOOK: Record<string, { icon: IconDefinition; accent: MetricAccent }> = {
  revenue: { icon: iconDollar, accent: 'blue' },
  users: { icon: iconUsers, accent: 'purple' },
  churn: { icon: iconRepeat, accent: 'orange' },
  session: { icon: iconClock, accent: 'green' },
};
const options = KPI_PERIODS.map(({ value, label }) => ({ value, label }));
const vs = computed(() => KPI_PERIODS.find((p) => p.value === period.value)!.vs);
const list = computed(() => props.figures(period.value));
function pick(v: string) {
  period.value = v as KpiPeriod;
  emit('periodChange', period.value);
}
</script>

<template>
  <div :class="styles.kpiBlock">
    <div :class="styles.kpiBar"><MetricPeriod :label="label" :options="options" :model-value="period" @update:model-value="pick" /></div>
    <div :class="styles.kpiGrid">
      <MetricShell v-for="f in list" :key="f.key" slim :title="f.title" :icon="(LOOK[f.key] ?? LOOK.revenue!).icon" :accent="(LOOK[f.key] ?? LOOK.revenue!).accent">
        <div :class="styles.valueStack">
          <MetricValue v-if="f.key === 'session'" :value="minutesAndSeconds(Number(f.value))" size="md" :label="`${f.value} seconds`" />
          <MetricValue v-else :value="f.value" :unit="f.unit" :currency="f.currency" size="md" :roll="typeof f.value === 'number'" />
          <MetricComparison :change="f.change" :invert="f.invert" :absolute="f.absolute">{{ vs }}</MetricComparison>
        </div>
        <Chart v-if="f.chart.kind === 'slot-ticks'" kind="slot-ticks" :accent="(LOOK[f.key] ?? LOOK.revenue!).accent" :legend="false" :data="f.chart.data" />
        <Chart v-else-if="f.chart.kind === 'slot-line'" kind="slot-line" :accent="(LOOK[f.key] ?? LOOK.revenue!).accent" :legend="false" :data="f.chart.data" />
        <Chart v-else kind="slot-meter" :accent="(LOOK[f.key] ?? LOOK.revenue!).accent" :legend="false" :data="f.chart.data" />
      </MetricShell>
    </div>
  </div>
</template>
