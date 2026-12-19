<script setup lang="ts">
import Heading from '../../../Heading/Heading.vue';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/lists/ListParts/CardHeader.module.css';

/** The head of a list card: a tile, a title with one line under it, and something at the end. Internal to the list blocks. */
defineProps<{
  /** The card's title (a level-3 heading). */
  title: string;
  /** The line under the title. */
  description?: string | undefined;
}>();
defineSlots<{
  /** In front of the text: an icon tile. */
  leading?(): unknown;
  /** The line under the title, when it is more than a string (overrides `description`). */
  description?(): unknown;
  /** After the text: a button, a badge, a count. */
  end?(): unknown;
}>();
</script>

<template>
  <div :class="styles.root">
    <span v-if="$slots.leading" :class="styles.leading"><slot name="leading" /></span>
    <div :class="styles.text">
      <Heading :level="3" :size="16" weight="semiBold" :class="styles.title">{{ title }}</Heading>
      <Text v-if="description || $slots.description" as="p" :size="14" tone="muted" :class="styles.description"><slot name="description">{{ description }}</slot></Text>
    </div>
    <span v-if="$slots.end" :class="styles.end"><slot name="end" /></span>
  </div>
</template>
