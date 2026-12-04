<script setup lang="ts">
import { computed } from 'vue';
import { enDataMetricParts } from '@orvain/utils';
import Dropdown from '../Dropdown/Dropdown.vue';
import DropdownMenuItem from '../DropdownMenuItem/DropdownMenuItem.vue';
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue';
import { useMessages } from '../../internal/useMessages';
import type { MetricPeriodProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const props = withDefaults(defineProps<MetricPeriodProps>(), { variant: 'segmented' });
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void; (e: 'valueChange', value: string): void }>();
const t = useMessages(enDataMetricParts);
const name = computed(() => t('data.metricParts.period', { title: props.label }));
const current = computed(() => props.options.find((o) => o.value === props.modelValue) ?? props.options[0]);
function pick(v: string) {
  emit('update:modelValue', v);
  emit('valueChange', v);
}
</script>

<template>
  <span :class="styles.period">
    <SegmentedControl v-if="variant === 'segmented'" size="2xs" pill :full-width="false" :aria-label="name" :items="options" :model-value="modelValue" @update:model-value="pick" />
    <Dropdown v-else pill trigger-look="quiet" :aria-label="name">
    <template #trigger>{{ current?.label }}</template>
    <DropdownMenuItem v-for="o in options" :key="o.value" pill :label="o.label" show-checkbox :checked="o.value === modelValue" @click="pick(o.value)" />
    </Dropdown>
  </span>
</template>
