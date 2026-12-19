<script setup lang="ts">
import { clsx } from 'clsx';
import Badge from '../../../Badge/Badge.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TimeStamp.module.css';

/** `muted` is the resting look, `live` (ink text) the time that is happening now, `late` (warning text) one that has slipped. */
export type TimeStampTone = 'muted' | 'live' | 'late';

export interface TimeStampProps {
  /** Machine-readable value of the `<time>` element ("14:05", "2026-12-04"). */
  dateTime?: string;
  /** Colour of the label. Default `muted`. */
  tone?: TimeStampTone;
}

withDefaults(defineProps<TimeStampProps>(), { dateTime: undefined, tone: 'muted' });

defineSlots<{
  /** The time or date as it reads ("2:05 PM", "Fri"). */
  default?: () => unknown;
}>();
</script>

<!-- The time or date chip of the Timeline family: a soft neutral pill (Badge) in a <time>, tabular figures.
     Only the label colour changes with `tone`; the fill stays the neutral soft one. -->
<template>
  <time :datetime="dateTime" :data-tone="tone" :class="styles.root">
    <Badge intent="neutral" appearance="soft" size="xs" pill :class="clsx(styles.badge, tone === 'live' && styles.live, tone === 'late' && styles.late)">
      <slot />
    </Badge>
  </time>
</template>
