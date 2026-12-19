<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { enDataActivityFeed, enDataMetricParts } from '@orvain/utils';
import ChartState from '../../../Chart/ChartState.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useMessages } from '../../../../internal/useMessages';
import type { FeedBlockState } from './types';

export interface FeedEmptyProps {
  /** `loading`: a Skeleton table. `empty`: a title and a line. `error`: the same with a Retry pill (emits `retry`). */
  state: Exclude<FeedBlockState, 'ready'>;
  /** Replace the words of the current look. */
  title?: string;
  hint?: string;
}

/** The body of a feed card that has no rows to show: loading, empty or could not load. One look (ChartState) for every activity feed and notification block. Internal. */
const props = defineProps<FeedEmptyProps>();
const emit = defineEmits<{ retry: [] }>();
const t = useMessages(enDataActivityFeed, enDataMetricParts);

/** How long the Retry pill keeps its loading state if the block never leaves `error` (a retry that fails again). */
const RETRY_MAX_MS = 4000;
const retrying = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => props.state,
  (s) => {
    if (s !== 'error') {
      clearTimeout(timer);
      retrying.value = false;
    }
  },
);
onBeforeUnmount(() => clearTimeout(timer));
function retry() {
  if (retrying.value) return;
  retrying.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (retrying.value = false), RETRY_MAX_MS);
  emit('retry');
}
</script>

<template>
  <ChartState
    :state="props.state"
    family="rows"
    illustration="comments-filled-floor"
    height="var(--orvain-chart-layout-state-height-sm)"
    :empty-title="props.title ?? t('data.activityFeed.emptyTitle')"
    :empty-text="props.hint ?? t('data.activityFeed.emptyHint')"
    :error-title="props.title ?? t('data.activityFeed.errorTitle')"
    :error-text="props.hint ?? t('data.activityFeed.errorHint')"
  >
    <template v-if="props.state === 'error'" #actions>
      <FlatButton variant="secondary" intent="neutral" size="3xs" pill :left-icon="false" :right-icon="false" :loading="retrying" :label="t('data.metricParts.retry')" @click="retry" />
    </template>
  </ChartState>
  <VisuallyHidden as="span" live>{{ retrying ? t('data.activityFeed.fdRetrying') : '' }}</VisuallyHidden>
</template>
