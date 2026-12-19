<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { iconClock, iconDollar, iconRepeat, iconUsers } from '@orvain/icons';
import type { IconDefinition } from '@orvain/icons';
import { KPI_PERIODS, enDataKpiMetricBlocks, kpiFigures, minutesAndSeconds } from '@orvain/utils';
import type { KpiPeriod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import Chart from '../../../Chart/Chart.vue';
import { MetricComparison, MetricPeriod, MetricShell, MetricTile, MetricValue } from '../../../MetricParts';
import type { KpiCardRowMetricProps } from '../types';
import styles from '@orvain/styles/components/blocks/metrics/MetricBlocks.module.css';

const props = withDefaults(defineProps<KpiCardRowMetricProps>(), { label: undefined, defaultPeriod: '30d', figures: kpiFigures });
const emit = defineEmits<{ (e: 'periodChange', period: KpiPeriod): void; (e: 'stateAction'): void }>();
const inst = getCurrentInstance();
// The state action shows only when the parent listens (read on every render).
const stateAction = () => (inst?.vnode.props?.onStateAction ? { onStateAction: () => emit('stateAction') } : {});
const t = useMessages(enDataKpiMetricBlocks);
const label = computed(() => props.label ?? t('data.kpiMetricBlocks.kpiRowLabel'));
const period = ref<KpiPeriod>(props.defaultPeriod);
const ICON: Record<string, IconDefinition> = { revenue: iconDollar, users: iconUsers, churn: iconRepeat, session: iconClock };
const options = KPI_PERIODS.map(({ value, label }) => ({ value, label }));
const vs = computed(() => KPI_PERIODS.find((p) => p.value === period.value)!.vs);
const list = computed(() => props.figures(period.value));
function pick(v: string) {
  period.value = v as KpiPeriod;
  emit('periodChange', period.value);
}
</script>

<template>
  <MetricShell v-if="state" :title="t('data.kpiMetricBlocks.kpiRowTitle')" :state="state" :state-title="stateTitle" :state-description="stateDescription" :state-action-label="stateActionLabel" v-bind="stateAction()" />
  <div v-else :class="styles.kpiBlock">
    <div :class="styles.kpiBar"><MetricPeriod :label="label" :options="options" :model-value="period" @update:model-value="pick" /></div>
    <div :class="styles.kpiGrid">
      <MetricTile v-for="f in list" :key="f.key" :title="f.title" :icon="ICON[f.key] ?? iconDollar">
        <template #value>
          <MetricValue v-if="f.key === 'session'" :value="minutesAndSeconds(Number(f.value))" size="md" :label="t('data.kpiMetricBlocks.kpiRowSeconds', { count: f.value })" />
          <MetricValue v-else :value="f.value" :unit="f.unit" :currency="f.currency" size="md" :roll="typeof f.value === 'number'" />
        </template>
        <template #comparison><MetricComparison :change="f.change" :invert="f.invert" :absolute="f.absolute">{{ vs }}</MetricComparison></template>
        <template #chart>
          <Chart v-if="f.chart.kind === 'slot-ticks'" accent="blue" kind="slot-ticks" :legend="false" :data="f.chart.data" />
          <Chart v-else-if="f.chart.kind === 'slot-line'" accent="blue" kind="slot-line" :legend="false" :data="f.chart.data" />
          <Chart v-else accent="blue" kind="slot-meter" :legend="false" :data="f.chart.data" />
        </template>
      </MetricTile>
    </div>
  </div>
</template>
