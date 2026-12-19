<script setup lang="ts">
import Badge from '../../../Badge/Badge.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import FeedTip from './FeedTip.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/**
 * UnreadDot: the 8px brand dot of an unread row (an empty fill Badge). It fades with opacity, never moves.
 * As a button (`as="button"`) it is not a tab stop (the feed moves with the arrow keys); read, its
 * hover is an empty ring; a tooltip carries `label` and `shortcut`. Internal to the activity feed and notification blocks.
 */
export interface UnreadDotProps {
  /** The row is unread: the dot is shown. Read, it fades out (the room it takes stays). */
  unread: boolean;
  /** `dot` (default) is a still mark. `button` is a round Icon Button around it that toggles read and unread. */
  as?: 'dot' | 'button' | undefined;
  /** `as="button"`: the button's name and its tooltip ("Mark as read"). */
  label?: string | undefined;
  /** `as="button"`: a keycap in the tooltip ("U"). */
  shortcut?: string | undefined;
}
const props = withDefaults(defineProps<UnreadDotProps>(), { as: 'dot', label: undefined, shortcut: undefined });
const emit = defineEmits<{
  /** `as="button"`: pressing the dot; mirrors React `onToggle`. */
  toggle: [event: MouseEvent];
}>();
</script>

<template>
  <FeedTip v-if="props.as === 'button'" :label="props.label ?? ''" :shortcut="props.shortcut">
    <IconButton :size="24" shape="round" :class="styles.dotButton" data-act="read" :tabindex="-1" :aria-label="props.label" @click="(e: MouseEvent) => emit('toggle', e)">
      <Badge appearance="fill" intent="brand" type="empty" size="2xs" pill :class="styles.dot" :data-on="props.unread ? 'true' : 'false'" data-unread-dot="" aria-hidden="true" />
    </IconButton>
  </FeedTip>
  <Badge v-else appearance="fill" intent="brand" type="empty" size="2xs" pill :class="styles.dot" :data-on="props.unread ? 'true' : 'false'" data-unread-dot="" aria-hidden="true" />
</template>
