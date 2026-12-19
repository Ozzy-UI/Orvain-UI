<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** One row of a ListCardRows: the `row-<key>` slot (or `text`) is its text, `end-<key>` its end, `lead-<key>` replaces `icon`. */
export interface ListCardRow {
  key: string;
  /** A glyph before the text. */
  icon?: IconSource | undefined;
  /** The row's text, when no `row-<key>` slot is given. */
  text?: string | undefined;
}

/**
 * ListCardRows: a soft card (surface-softer, radius lg) of rows, each an icon, a line of text and something at its end,
 * at least 40 high. For the thread's commits, a panel's stats and profile lines. Internal to the activity feed and notification blocks.
 */
export interface ListCardRowsProps {
  rows: readonly ListCardRow[];
  /** What the list is called. */
  label?: string | undefined;
}
const props = withDefaults(defineProps<ListCardRowsProps>(), { label: undefined });
defineSlots<Record<string, (() => unknown) | undefined>>();
</script>

<template>
  <div :class="styles.card" role="list" :aria-label="props.label">
    <div v-for="r in props.rows" :key="r.key" :class="styles.cardRow" role="listitem">
      <span v-if="$slots[`lead-${r.key}`]" :class="styles.cardIcon"><slot :name="`lead-${r.key}`" /></span>
      <span v-else-if="r.icon" :class="styles.cardIcon"><IconBase :icon="r.icon" :size="18" :stroke-width="1.6" /></span>
      <Text as="span" :size="14" :leading="1.4" tone="secondary" :class="styles.cardText"><slot :name="`row-${r.key}`">{{ r.text }}</slot></Text>
      <span v-if="$slots[`end-${r.key}`]" :class="styles.cardEnd"><slot :name="`end-${r.key}`" /></span>
    </div>
  </div>
</template>
