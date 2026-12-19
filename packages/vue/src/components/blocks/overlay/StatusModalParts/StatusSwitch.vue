<script setup lang="ts">
import { STATUS_ORDER, type OrvainTranslate, type StatusKey } from '@orvain/utils';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';

/** The status switch: a radio group with a sliding thumb. Internal to the status modal blocks. */
defineProps<{ status: StatusKey; t: OrvainTranslate }>();
const emit = defineEmits<{ pick: [status: StatusKey] }>();
</script>

<template>
  <SegmentedControl
    size="36"
    pill
    :full-width="false"
    :aria-label="t('data.statusModal.statusGroup')"
    :items="STATUS_ORDER.map((k) => ({ value: k, label: t(`data.statusModal.${k}`) }))"
    :model-value="status"
    @update:model-value="(v) => emit('pick', v as StatusKey)"
  />
</template>
