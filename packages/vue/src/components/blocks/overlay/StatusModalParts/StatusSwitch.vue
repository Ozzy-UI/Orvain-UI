<script setup lang="ts">
import { STATUS_ORDER, type OrvainTranslate, type StatusKey } from '@orvain/utils';
import SegmentedControl, { type SegmentedControlDot } from '../../../SegmentedControl/SegmentedControl.vue';

/** The status switch: a radio group with a sliding thumb. Internal to the status modal blocks. */
defineProps<{ status: StatusKey; disabled: boolean; t: OrvainTranslate }>();
const emit = defineEmits<{ pick: [status: StatusKey] }>();

const DOT: Record<StatusKey, SegmentedControlDot> = { error: 'error', warning: 'warning', success: 'success', info: 'brand' };
</script>

<template>
  <SegmentedControl
    size="36"
    :full-width="false"
    :aria-label="t('data.statusModal.statusGroup')"
    :disabled="disabled"
    :items="STATUS_ORDER.map((k) => ({ value: k, label: t(`data.statusModal.${k}`), dot: DOT[k] }))"
    :model-value="status"
    @update:model-value="(v) => emit('pick', v as StatusKey)"
  />
</template>
