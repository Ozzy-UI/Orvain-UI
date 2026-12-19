<script setup lang="ts">
/**
 * ChapterMarker — a chapter's number bubble and name. One part for the wave's
 * markers, the video chapter chip, the chapter cards and the scrubber names.
 */
import Badge from '../Badge/Badge.vue';
import MediaBadge from '../MediaBadge/MediaBadge.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/ChapterMarker/ChapterMarker.module.css';

export interface ChapterMarkerProps {
  /** The chapter's number (1 is the first). */
  number: number;
  /** The chapter's name. */
  label: string;
  /** The chapter playing now: ink, with a filled number. */
  current?: boolean;
  /** Sits on a picture: the number is a MediaBadge on the glass. */
  onMedia?: boolean;
}

withDefaults(defineProps<ChapterMarkerProps>(), { current: false, onMedia: false });
</script>

<template>
  <span :class="styles.root" :aria-current="current ? 'step' : undefined" :data-current="current ? '' : undefined">
    <MediaBadge v-if="onMedia" :strong="current">{{ number }}</MediaBadge>
    <Badge v-else :appearance="current ? 'fill' : 'soft'" :intent="current ? 'black' : 'neutral'" pill size="2xs" type="numberOnly" :label="String(number)" />
    <Text as="span" :size="12" :weight="current ? 'medium' : 'regular'" :tone="onMedia ? 'inherit' : current ? 'primary' : 'secondary'" truncate>{{ label }}</Text>
  </span>
</template>
