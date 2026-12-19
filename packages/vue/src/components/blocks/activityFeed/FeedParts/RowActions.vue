<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import ButtonGroup from '../../../ButtonGroup/ButtonGroup.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import FeedTip from './FeedTip.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** One quiet action: an Icon Button with a tooltip (`label` and `shortcut`). */
export interface RowAction {
  key: string;
  icon: IconSource;
  label: string;
  /** A keycap in the tooltip ("R"). */
  shortcut?: string | undefined;
  disabled?: boolean | undefined;
  /** Names the action for the feed's key handling (`data-act`). */
  act?: string | undefined;
}

/**
 * RowActions: the pill of quiet actions over a row. A library Button Group (pill, white tray) of 28 round Icon Buttons,
 * shown on hover and focus, always shown where there is no hover. Put it as a direct child of the row (a `position: relative` box)
 * and it sits inside the row's own box, so no `overflow` on the row's parents is needed to show it.
 * The buttons are reached with the arrow keys, not Tab. Internal to the activity feed and notification blocks.
 */
export interface RowActionsProps {
  /** What the pill is called. */
  label?: string | undefined;
  /** `corner`: over the bottom right corner. `gutter`: under a corner time. `middle`: centred on the row, in the time's place. `side`: a column of its own at the row's end (a narrow card: a line of its own); the row keeps the room. Default `corner`. */
  at?: 'corner' | 'gutter' | 'middle' | 'side' | undefined;
  /** Keeps the pill shown (a menu of one of its buttons is open). */
  pinned?: boolean | undefined;
  /** Data-driven actions: each is an Icon Button 28 round with a tooltip; `action` fires with its key. */
  actions?: readonly RowAction[] | undefined;
}
const props = withDefaults(defineProps<RowActionsProps>(), { label: undefined, at: 'corner', pinned: false, actions: undefined });
const emit = defineEmits<{
  /** An action was pressed; mirrors React `RowAction.onClick`. */
  action: [key: string];
}>();
defineSlots<{
  /** Your own cells (a FeedMenu, Icon Buttons), after `actions`. */
  default?(): unknown;
}>();
</script>

<template>
  <ButtonGroup :class="clsx(styles.actions, styles[`at-${props.at}`])" look="tray" tone="white" corners="round" :size="28" own-buttons :label="props.label" :data-pinned="props.pinned ? '' : undefined">
    <FeedTip v-for="a in props.actions" :key="a.key" :label="a.label" :shortcut="a.shortcut">
      <IconButton :size="28" shape="round" :icon="a.icon" :aria-label="a.label" :tabindex="-1" :data-act="a.act ?? a.key" :disabled="a.disabled" @click="emit('action', a.key)" />
    </FeedTip>
    <slot />
  </ButtonGroup>
</template>
