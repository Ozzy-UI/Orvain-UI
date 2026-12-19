<script setup lang="ts">
import type { IllustrationName } from '@orvain/assets';
import EmptyState from '../../state/EmptyState/EmptyState.vue';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

/** An empty or done state: the shared EmptyState (compact) with an isometric illustration, a title, a line and an optional action (slot). Internal to the list blocks. */
/** `illustration` defaults to the search artwork. */
const props = withDefaults(defineProps<{ illustration?: IllustrationName; title: string; hint?: string }>(), { illustration: 'search-outlined-floor' });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <EmptyState compact :illustration="props.illustration" :class="styles.zero" :title="props.title" :description="props.hint">
    <template v-if="$slots.default" #actions><slot /></template>
  </EmptyState>
</template>
