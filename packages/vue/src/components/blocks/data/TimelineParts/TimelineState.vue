<script setup lang="ts">
import ChartState from '../../../Chart/ChartState.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TimelineState.module.css';

/** Loading, empty and error of a timeline, a feed or a tree: the shared in-block ChartState (rows family), at the list's height. Internal. */
const props = defineProps<{
  state: 'loading' | 'empty' | 'error';
  /** The grey Retry pill shows when set (error state); emits `retry`. */
  retry?: boolean;
  /** Read while loading. */
  name?: string;
}>();
const emit = defineEmits<{ retry: [] }>();
</script>

<template>
  <ChartState illustration="tasks-filled-floor" :state="props.state" family="rows" :name="props.name" :class="styles.box" :retry="props.retry" @retry="emit('retry')" />
</template>
