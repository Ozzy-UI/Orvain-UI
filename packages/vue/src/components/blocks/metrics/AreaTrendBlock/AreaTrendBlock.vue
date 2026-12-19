<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { iconTrendingUp } from '@orvain/icons';
import { AREA_TREND_DEMO, areaTrendView, metricThousands, enDataMetricBlocks, type AreaTrendPeriod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Chart } from '../../../Chart';
import { MetricComparison, MetricKey, MetricLegend, MetricShell, MetricValue } from '../../../MetricParts';

export interface AreaTrendBlockProps {
  /** Card title (default: "Earnings", translated). */
  title?: string;
  /** One entry per option of the period control; a period with fewer than 12 actual months draws the rest as forecast. */
  periods?: AreaTrendPeriod[];
  /** The option shown first (default: the last). */
  defaultPeriod?: string;
  updated?: string;
  linkLabel?: string;
  /** Swap the body for a loading, empty or error state. */
  state?: 'loading' | 'empty' | 'error';
  /** What the empty or error state says (default: a translated message). */
  stateTitle?: string;
  /** A second line under the state message. */
  stateDescription?: string;
  /** The state's action button ("Retry" for an error); the `stateAction` event fires on click. */
  stateActionLabel?: string;
}

const props = withDefaults(defineProps<AreaTrendBlockProps>(), {
  title: undefined,
  periods: () => AREA_TREND_DEMO,
  defaultPeriod: undefined,
  updated: undefined,
  linkLabel: undefined,
  state: undefined,
  stateTitle: undefined,
  stateDescription: undefined,
  stateActionLabel: undefined,
});
const t = useMessages(enDataMetricBlocks);
const title = computed(() => props.title ?? t('data.metricBlocks.areaTitle'));
const updated = computed(() => props.updated ?? t('data.metricBlocks.areaUpdated'));
const linkLabel = computed(() => props.linkLabel ?? t('data.metricBlocks.areaLink'));
const emit = defineEmits<{ periodChange: [id: string]; linkClick: []; stateAction: [] }>();
// The state action shows only when the parent listens (read on every render).
const inst = getCurrentInstance();
const stateListeners = () => (inst?.vnode.props?.onStateAction ? { onStateAction: () => emit('stateAction') } : {});

const period = ref(props.defaultPeriod ?? props.periods[props.periods.length - 1]!.id);
const current = computed(() => props.periods.find((p) => p.id === period.value) ?? props.periods[0]!);
const v = computed(() => areaTrendView(current.value));
const partial = computed(() => current.value.actual < 12);
const options = computed(() => props.periods.map((p) => ({ value: p.id, label: p.label })));
const meta = computed(() => [
  { label: t('data.metricBlocks.period'), value: v.value.range },
  { label: t('data.metricBlocks.bestMonth'), value: v.value.best },
  partial.value ? { label: t('data.metricBlocks.forecastYear'), value: metricThousands(v.value.forecastTotal) } : { label: t('data.metricBlocks.monthlyAverage'), value: metricThousands(v.value.forecastTotal / 12) },
]);
const legendItems = computed(() => [
  { key: 'earned', label: t('data.metricBlocks.earned'), value: metricThousands(v.value.earned), texture: 'hatch' as const, tone: 'blue' as const },
  ...(partial.value ? [{ key: 'forecast', label: v.value.forecastLabel, value: metricThousands(v.value.forecastRest), texture: 'dash' as const, tone: 'blue' as const }] : []),
]);
function setPeriod(id: string) {
  period.value = id;
  emit('periodChange', id);
}
</script>

<template>
  <MetricShell
    :title="title"
    :icon="iconTrendingUp"
    :periods="{ label: title, options, modelValue: period, 'onUpdate:modelValue': setPeriod }"
    :footer-props="{ updated, linkLabel, onLinkClick: () => emit('linkClick') }"
    :state="state"
    :state-title="stateTitle"
    :state-description="stateDescription"
    :state-action-label="stateActionLabel"
    v-bind="stateListeners()"
  >
    <MetricKey :facts="meta">
      <template #value><MetricValue :value="v.earned.toFixed(1)" currency="$" unit="k" /></template>
      <template #comparison><MetricComparison :change="v.change">{{ t('data.metricBlocks.vs', { what: current.against }) }}</MetricComparison></template>
    </MetricKey>
    <Chart accent="blue" kind="line" height="var(--orvain-metrics-layout-area-trend-chart-height)" :data="v.chart" :summary="v.summary" :legend="false" />
    <MetricLegend inline :items="legendItems" />
  </MetricShell>
</template>
