<script setup lang="ts">
import { computed } from 'vue';
import Skeleton from '../../../Skeleton/Skeleton.vue';
import styles from '@orvain/styles/components/blocks/state/LoadingState/LoadingState.module.css';

export type LoadingPreset = 'card' | 'list' | 'table' | 'page' | 'avatar';

export interface LoadingStateProps {
  /** Pre-built skeleton layout. Defaults to 'card'. */
  preset?: LoadingPreset;
  /** How many repeat rows for list/table presets. Defaults to 3. */
  rows?: number;
}

const props = withDefaults(defineProps<LoadingStateProps>(), {
  preset: 'card',
  rows: 3,
});

const TABLE_COLUMNS = 4;

const rowIndexes = computed(() => Array.from({ length: props.rows }, (_, i) => i));
const columnIndexes = Array.from({ length: TABLE_COLUMNS }, (_, i) => i);
</script>

<template>
  <!-- Built from the library Skeleton layouts (card, avatar row, text bars); this block only arranges them. -->
  <div :class="styles.root" aria-busy="true" aria-live="polite">
    <Skeleton v-if="preset === 'card'" intent="card" width="100%" />

    <div v-else-if="preset === 'list'" :class="styles.list">
      <Skeleton v-for="i in rowIndexes" :key="i" intent="avatar" width="100%" />
    </div>

    <Skeleton v-else-if="preset === 'avatar'" intent="avatar" width="100%" />

    <div v-else-if="preset === 'table'" :class="styles.table">
      <div :class="styles.tableRow">
        <div v-for="c in columnIndexes" :key="c" :class="styles.cell"><Skeleton intent="text" width="100%" /></div>
      </div>
      <div v-for="i in rowIndexes" :key="i" :class="styles.tableRow">
        <div v-for="c in columnIndexes" :key="c" :class="styles.cell"><Skeleton intent="text" width="100%" /></div>
      </div>
    </div>

    <div v-else-if="preset === 'page'" :class="styles.page">
      <Skeleton intent="text" :lines="2" width="100%" />
      <Skeleton intent="card" width="100%" />
      <Skeleton intent="card" width="100%" />
    </div>
  </div>
</template>
