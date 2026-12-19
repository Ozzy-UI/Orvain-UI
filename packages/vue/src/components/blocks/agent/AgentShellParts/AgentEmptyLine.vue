<script setup lang="ts">
import type { IllustrationName } from '@orvain/assets';
import EmptyState from '../../state/EmptyState/EmptyState.vue';

/** The one calm line a block shows in place of its list when it has nothing to list yet: the shared EmptyState `line` with its isometric picture. Internal. */
withDefaults(defineProps<{
  /** The isometric picture beside the line (default `tasks-filled-floor`, the one every agent block's empty line shares). */
  illustration?: IllustrationName | undefined;
}>(), { illustration: 'tasks-filled-floor' });
defineSlots<{ /** The line's text. */ default(): unknown }>();
</script>

<template>
  <EmptyState line :illustration="illustration"><template #title><slot /></template></EmptyState>
</template>
