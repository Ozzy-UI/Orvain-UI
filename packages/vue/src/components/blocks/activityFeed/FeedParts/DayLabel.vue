<script setup lang="ts">
import type { Component } from 'vue';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** DayLabel: "Today", "Yesterday", "Mon 2 Nov": small semibold muted text in normal case, no tracking. Internal to the activity feed and notification blocks. */
export interface DayLabelProps {
  label: string;
  id?: string | undefined;
  /** The element. Default `span`. */
  as?: string | Component | undefined;
}
const props = withDefaults(defineProps<DayLabelProps>(), { id: undefined, as: 'span' });
</script>

<template>
  <Text :id="props.id" :as="props.as" :size="12" weight="semiBold" tone="muted" :class="styles.day">{{ props.label }}</Text>
</template>
