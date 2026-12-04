<script setup lang="ts">
import EmptyState from '../blocks/state/EmptyState/EmptyState.vue';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuEmptyProps {
  /** What is missing ("No results for “x”"). Also the `title` slot. */
  title?: string;
  /** What to try instead. Also the `description` slot. */
  description?: string;
}

withDefaults(defineProps<CommandMenuEmptyProps>(), { title: undefined, description: undefined });

defineSlots<{
  /** Replaces `title`. */
  title?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
  /** A small visual above the text (a few faces, a glyph). */
  icon?(): unknown;
}>();
</script>

<template>
  <EmptyState inline :illustration="false" :title="title ?? ''" :description="description" :class="styles.empty">
    <template v-if="$slots.icon" #icon><slot name="icon" /></template>
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
  </EmptyState>
</template>
