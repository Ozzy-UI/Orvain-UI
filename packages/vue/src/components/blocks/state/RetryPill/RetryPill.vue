<script setup lang="ts">
import { enDataMetricParts } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import FlatButton from '../../../FlatButton/FlatButton.vue';

/** Internal: the one Retry pill (secondary, neutral, pill) that BlockBodyState and ChartState show under a failed state, and failed steps and rows show in place. */
withDefaults(
  defineProps<{
    /** `3xs` (default) under a failed state; `xs` beside other `xs` buttons in a row (an error row, a failed step's actions). The look stays the same. */
    size?: '3xs' | 'xs';
  }>(),
  { size: '3xs' },
);
const emit = defineEmits<{ retry: [] }>();
const t = useMessages(enDataMetricParts);
</script>

<template>
  <FlatButton variant="secondary" intent="neutral" :size="size" pill :left-icon="false" :right-icon="false" :label="t('data.metricParts.retry')" @click="emit('retry')" />
</template>
