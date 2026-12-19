<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import ChartState, { type ChartStateFamily } from '../Chart/ChartState.vue';
import styles from '@orvain/styles/components/ChartFrame/ChartFrame.module.css';

/** What a chart shows: its data (`ready`), a placeholder (`loading`), or a message (`empty`, `error`). */
export type ChartFrameStateName = 'ready' | 'loading' | 'empty' | 'error';

export interface ChartFrameStateProps {
  /** The state to show (`ready` renders nothing). */
  state: ChartFrameStateName;
  /** Skeleton shape: the chart's family: `bars` (default), `line`, `radial` or `table`; a dense `line` is one soft stripe (a sparkline). */
  shape?: ChartStateFamily;
  /** A line of text high: the messages shrink to one inline line. */
  dense?: boolean;
  /** Empty: the heading (default "No data"). */
  emptyTitle?: string;
  /** Empty: the line under it. */
  emptyText?: string;
  /** Error: the heading (default "Couldn't load"). */
  errorTitle?: string;
  /** Error: the line under it. */
  errorText?: string;
}

withDefaults(defineProps<ChartFrameStateProps>(), {
  shape: 'bars',
  dense: false,
  emptyTitle: undefined,
  emptyText: undefined,
  errorTitle: undefined,
  errorText: undefined,
});

const emit = defineEmits<{
  /** Error: the neutral "Retry" pill was pressed. The pill shows only when a listener is set. */
  retry: [];
}>();

const hasRetry = computed(() => Boolean(getCurrentInstance()?.vnode.props?.onRetry));
</script>

<template>
  <ChartState
    v-if="state !== 'ready'"
    :state="state"
    :family="shape"
    :dense="dense"
    :class="styles.stateBox"
    :empty-title="emptyTitle"
    :empty-text="emptyText"
    :error-title="errorTitle"
    :error-text="errorText"
    :retry="hasRetry"
    @retry="emit('retry')"
  />
</template>
