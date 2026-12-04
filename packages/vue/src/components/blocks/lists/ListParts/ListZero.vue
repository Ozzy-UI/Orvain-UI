<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import IconTile from '../../../IconTile/IconTile.vue';
import EmptyState from '../../state/EmptyState/EmptyState.vue';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

/** An empty or done state: the shared EmptyState (list size) with an icon disc, a title, a line and an optional action (slot). Internal to the list blocks. */
const props = defineProps<{ icon: IconSource; title: string; hint?: string }>();
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <EmptyState inline :illustration="false" :class="styles.zero" :title="props.title" :description="props.hint">
    <template #icon><IconTile appearance="soft" intent="neutral" :size="40" shape="circle" :icon="props.icon" :icon-size="20" /></template>
    <template v-if="$slots.default" #actions><slot /></template>
  </EmptyState>
</template>
