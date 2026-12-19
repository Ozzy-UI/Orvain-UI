<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import type { TextTone } from '../../../Text/Text.vue';
import FeedTip from './FeedTip.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** FeedTime: a row's time in small tabular text; hovering or focusing it shows the full date in a tooltip. Internal to the activity feed and notification blocks. */
export interface FeedTimeProps {
  /** The full date for a `<time datetime>`. */
  dateTime?: string | undefined;
  /** The full date and time in the tooltip ("Monday, 2 November, 14:05"). Without it, no tooltip. */
  full?: string | undefined;
  /** Default `muted`. */
  tone?: TextTone | undefined;
  /** Default `regular`. */
  weight?: 'regular' | 'medium' | undefined;
}
const props = withDefaults(defineProps<FeedTimeProps>(), { dateTime: undefined, full: undefined, tone: 'muted', weight: 'regular' });
defineSlots<{
  /** The short time ("4m", "Mon"). */
  default(): unknown;
}>();
</script>

<template>
  <FeedTip v-if="props.full" :label="props.full">
    <Text as="span" :size="12" :weight="props.weight" :tone="props.tone" leading="inherit" numeric :class="styles.time"><time v-if="props.dateTime" :datetime="props.dateTime"><slot /></time><slot v-else /></Text>
  </FeedTip>
  <Text v-else as="span" :size="12" :weight="props.weight" :tone="props.tone" leading="inherit" numeric :class="styles.time"><time v-if="props.dateTime" :datetime="props.dateTime"><slot /></time><slot v-else /></Text>
</template>
