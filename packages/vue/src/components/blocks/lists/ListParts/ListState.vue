<script setup lang="ts">
import ChartState from '../../../Chart/ChartState.vue';
import ListZero from './ListZero.vue';

/** The body of a list card that has no rows to show: loading, empty or could not load. `loading` and `error` are the shared in-block state (ChartState); `empty` keeps the isometric picture. Internal to the list, notification and feed blocks. */
defineProps<{
  state: 'loading' | 'empty' | 'error';
  /** The block's name, read while loading. */
  name?: string | undefined;
  /** The words of the empty look. */
  title: string;
  hint?: string | undefined;
  /** The words of the error look. Default "Couldn't load". */
  errorTitle?: string | undefined;
  errorText?: string | undefined;
}>();
const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <div v-if="state === 'empty'" role="status">
    <ListZero :title="title" :hint="hint" />
  </div>
  <ChartState v-else family="rows" :state="state" :name="name" height="var(--orvain-chart-layout-state-height-md)" :error-title="errorTitle" :error-text="errorText" retry @retry="emit('retry')" />
</template>
