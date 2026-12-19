<script setup lang="ts">
import type { IllustrationName } from '@orvain/assets';
import { enDataMetricParts } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import EmptyState from '../EmptyState/EmptyState.vue';
import ErrorState from '../ErrorState/ErrorState.vue';
import RetryPill from '../RetryPill/RetryPill.vue';
import LoadingState from '../LoadingState/LoadingState.vue';
import type { LoadingPreset } from '../LoadingState/LoadingState.vue';
import styles from '@orvain/styles/components/blocks/state/BlockBodyState/BlockBodyState.module.css';

/** The three states a block shows in place of its body. */
export type BlockBodyStateName = 'loading' | 'empty' | 'error';

/**
 * Internal: what any block shows in place of its body while it loads, has nothing or
 * failed. The shared LoadingState, EmptyState (compact) and ErrorState (compact, its own
 * picture) with the same Retry pill as ChartState. The block keeps its header and frame.
 */
withDefaults(
  defineProps<{
    state: BlockBodyStateName;
    /** The skeleton that matches the block's body. Default `list`. */
    preset?: LoadingPreset;
    /** Skeleton rows while loading. */
    rows?: number;
    /** The picture of the empty state. */
    illustration?: IllustrationName;
    /** The block's own short empty copy. */
    emptyTitle: string;
    emptyText?: string;
    /** Default: the shared "Couldn't load". */
    errorTitle?: string;
    errorText?: string;
    /** Shows the Retry pill under the error (the `retry` event). Default true; pass false when the parent has no listener. */
    retryable?: boolean;
  }>(),
  { preset: 'list', rows: undefined, illustration: undefined, emptyText: undefined, errorTitle: undefined, errorText: undefined, retryable: true },
);
const emit = defineEmits<{ /** Retry pressed on the error state; the pill shows while `retryable`. */ retry: [] }>();
const t = useMessages(enDataMetricParts);
</script>

<template>
  <div :class="styles.root" :data-state="state" :role="state === 'error' ? 'alert' : undefined">
    <LoadingState v-if="state === 'loading'" :preset="preset" :rows="rows" />
    <EmptyState v-else-if="state === 'empty'" compact :illustration="illustration" :title="emptyTitle" :description="emptyText" />
    <ErrorState v-else compact :title="errorTitle ?? t('data.metricParts.loadFailed')" :description="errorText">
      <template v-if="retryable" #actions>
        <RetryPill @retry="emit('retry')" />
      </template>
    </ErrorState>
  </div>
</template>
