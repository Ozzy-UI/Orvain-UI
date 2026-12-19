<script setup lang="ts">
import { computed } from 'vue';
import { nodeView, type ChartNode } from '@orvain/utils';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

defineOptions({ name: 'ChartNodeView' });
const props = defineProps<{ node: ChartNode; hidden: ReadonlySet<string>; dimmed?: string | null | undefined }>();

const v = computed(() => nodeView(props.node));
const classes = computed(() => [
  ...v.value.keys.map((k) => (styles as Record<string, string>)[k]),
  v.value.series && props.hidden.has(v.value.series) ? styles.off : undefined,
  v.value.series && props.dimmed && v.value.series !== props.dimmed ? styles.dim : undefined,
]);
const style = computed(() => (v.value.delay != null ? { '--dl': `${v.value.delay}ms` } : undefined));
</script>

<template>
  <rect v-if="v.tag === 'rect'" :class="classes" :style="style" :data-series="v.series" v-bind="v.attrs" />
  <path v-else-if="v.tag === 'path'" :class="classes" :style="style" :data-series="v.series" v-bind="v.attrs" />
  <line v-else-if="v.tag === 'line'" :class="classes" :style="style" :data-series="v.series" v-bind="v.attrs" />
  <circle v-else-if="v.tag === 'circle'" :class="classes" :style="style" :data-series="v.series" v-bind="v.attrs" />
  <text v-else-if="v.tag === 'text'" :class="classes" :style="style" :data-series="v.series" v-bind="v.attrs">{{ v.text }}<tspan v-if="v.suffix" :class="styles.suffix">{{ v.suffix }}</tspan><title v-if="v.title">{{ v.title }}</title></text>
  <g v-else :class="classes" :style="style" :data-series="v.series" v-bind="v.attrs">
    <ChartNodeView v-for="(c, i) in v.children" :key="i" :node="c" :hidden="hidden" :dimmed="dimmed" />
  </g>
</template>
