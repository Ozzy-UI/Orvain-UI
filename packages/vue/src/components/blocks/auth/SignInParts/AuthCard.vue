<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { styles } from './shell';

/** The auth card: r20, white, a quiet lift. A form (Enter submits) or a plain box. */
const props = defineProps<{
  /** The card is a form when it has a label: Enter submits. */
  formLabel?: string | undefined;
  /** The card swaps its content: the entrance plays again. */
  swap?: boolean | undefined;
  /** Card width in px (404 by default). */
  width?: number | undefined;
}>();
const emit = defineEmits<{ submit: [] }>();
defineSlots<{ default(): unknown }>();
const cls = computed(() => clsx(styles.card, props.swap && styles.swap));
const style = computed(() => (props.width ? { '--au-cw': `${props.width}px` } : undefined));
</script>

<template>
  <form v-if="props.formLabel !== undefined" :class="cls" :style="style" novalidate :aria-label="props.formLabel" @submit.prevent="emit('submit')"><slot /></form>
  <div v-else :class="cls" :style="style"><slot /></div>
</template>
