<script setup lang="ts">
import { computed, ref } from 'vue';
import { iconTrendingUp } from '@orvain/icons';
import { AREA_TREND_DEMO, areaTrendView, enDataMetricBlocks, type AreaTrendPeriod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Chart } from '../../../Chart';
import { MetricComparison, MetricFooter, MetricLegend, MetricMeta, MetricPeriod, MetricShell, MetricValue } from '../../../MetricParts';
import styles from '@orvain/styles/components/blocks/metrics/MetricBlocks.module.css';

export interface AreaTrendBlockProps {
  /** Card title (default: "Earnings", translated). */
  title?: string;
  /** One entry per option of the period control; a period with fewer than 12 actual months draws the rest as forecast. */
  periods?: AreaTrendPeriod[];
  /** The option shown first (default: the last). */
  defaultPeriod?: string;
  updated?: string;
  linkLabel?: string;
}

const props = withDefaults(defineProps<AreaTrendBlockProps>(), {
  title: undefined,
  periods: () => AREA_TREND_DEMO,
  defaultPeriod: undefined,
  updated: undefined,
  linkLabel: undefined,
});
const t = useMessages(enDataMetricBlocks);
const title = computed(() => props.title ?? t('data.metricBlocks.areaTitle'));
const updated = computed(() => props.updated ?? t('data.metricBlocks.areaUpdated'));
const linkLabel = computed(() => props.linkLabel ?? t('data.metricBlocks.areaLink'));
const emit = defineEmits<{ periodChange: [id: string]; linkClick: [] }>();

const period = ref(props.defaultPeriod ?? props.periods[props.periods.length - 1]!.id);
const current = computed(() => props.periods.find((p) => p.id === period.value) ?? props.periods[0]!);
const v = computed(() => areaTrendView(current.value));
const partial = computed(() => current.value.actual < 12);
const options = computed(() => props.periods.map((p) => ({ value: p.id, label: p.label })));
const meta = computed(() => [
  { label: v.value.range },
  { label: t('data.metricBlocks.bestMonth'), value: v.value.best },
  partial.value ? { label: t('data.metricBlocks.forecastYear'), value: `$${v.value.forecastTotal.toFixed(1)}k` } : { label: t('data.metricBlocks.monthlyAverage'), value: `$${(v.value.forecastTotal / 12).toFixed(1)}k` },
]);
const legendItems = computed(() => [
  { key: 'earned', label: t('data.metricBlocks.earned'), value: `$${v.value.earned.toFixed(1)}k`, texture: 'hatch' as const, tone: 'blue' as const },
  ...(partial.value ? [{ key: 'forecast', label: v.value.forecastLabel, value: `$${v.value.forecastRest.toFixed(1)}k`, texture: 'dash' as const, tone: 'blue' as const }] : []),
]);
function setPeriod(id: string) {
  period.value = id;
  emit('periodChange', id);
}
</script>

<template>
  <MetricShell :title="title" :icon="iconTrendingUp">
    <template #period>
      <MetricPeriod :label="title" :options="options" :model-value="period" @update:model-value="setPeriod" />
    </template>
    <div :class="styles.key">
      <MetricValue :value="v.earned.toFixed(1)" currency="$" unit="k" />
      <MetricComparison :change="v.change">{{ t('data.metricBlocks.vs', { what: current.against }) }}</MetricComparison>
    </div>
    <MetricMeta :items="meta" />
    <Chart kind="line" :height="210" :data="v.chart" :summary="v.summary" :legend="false" />
    <MetricLegend inline :items="legendItems" />
    <template #footer>
      <MetricFooter :updated="updated" :link-label="linkLabel" @link-click="emit('linkClick')" />
    </template>
  </MetricShell>
</template>
