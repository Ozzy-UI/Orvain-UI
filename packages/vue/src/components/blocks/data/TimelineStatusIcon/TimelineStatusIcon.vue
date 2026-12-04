<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineCancel, iconTimelineCar, iconTimelineCheckCircle, iconTimelineHourglass, type IconDefinition } from '@orvain/icons';
import styles from '@orvain/styles/components/blocks/data/TimelineStatusIcon/TimelineStatusIcon.module.css';

/** Figma "State" axis of Timeline Progress Icons. */
export type TimelineStatusIconState =
  | 'empty'
  | 'default'
  | 'active'
  | 'in-progress'
  | 'error'
  | 'success'
  | 'cancelled';
/** Figma "Style" axis. */
export type TimelineStatusIconAppearance = 'border' | 'solid' | 'tint';
/** Figma "Type" axis: `consistent` keeps the swap icon in every state;
 *  `state-change` swaps to an hourglass / cancel / check glyph for
 *  In progress / Error / Success. */
export type TimelineStatusIconType = 'consistent' | 'state-change';

/** Node shape: the Figma `circle` or a rounded `square` (Timeline Events). */
export type TimelineStatusIconShape = 'circle' | 'square';
/** Node size: `md` 32px with a 16px glyph (Figma) or `sm` 24px with a 14px glyph. */
export type TimelineStatusIconSize = 'sm' | 'md';

/** Colour of the small dot a free node can draw in place of the glyph. */
export type TimelineStatusIconDot = 'brand' | 'ink';

export interface TimelineStatusIconProps {
  /** Figma "State". Default `empty` (the Figma default variant). */
  state?: TimelineStatusIconState;
  /** Figma "Style". Default `border`. */
  appearance?: TimelineStatusIconAppearance;
  /** Figma "Type". Default `consistent`. */
  iconType?: TimelineStatusIconType;
  /** Figma "Swap Icon". Default the Figma car glyph (`timeline-car`). */
  icon?: IconSource;
  /** Spoken status. When set the icon is `role="img"` with this name;
   *  otherwise it is decorative (`aria-hidden`). */
  statusLabel?: string;
  /** Default `circle`. */
  shape?: TimelineStatusIconShape;
  /** Default `md`. */
  size?: TimelineStatusIconSize;
  /** A small dot drawn in place of the glyph (a free node): `brand` or `ink`. The default slot wins over it. */
  dot?: TimelineStatusIconDot;
}

defineSlots<{
  /** A free node: an avatar, a logo tile or a small dot drawn in place of the glyph. */
  default?: () => unknown;
}>();
const slots = useSlots();

const props = withDefaults(defineProps<TimelineStatusIconProps>(), {
  state: 'empty',
  appearance: 'border',
  iconType: 'consistent',
  icon: () => iconTimelineCar,
  statusLabel: undefined,
  shape: 'circle',
  size: 'md',
});

const STATE_CLASS: Record<TimelineStatusIconState, string | undefined> = {
  empty: styles.empty,
  default: styles.default,
  active: styles.active,
  'in-progress': styles.inProgress,
  error: styles.error,
  success: styles.success,
  cancelled: styles.cancelled,
};

const STATE_CHANGE_ICON: Partial<Record<TimelineStatusIconState, IconDefinition>> = {
  'in-progress': iconTimelineHourglass,
  error: iconTimelineCancel,
  success: iconTimelineCheckCircle,
};

const glyph = computed<IconSource>(() =>
  props.iconType === 'state-change' ? (STATE_CHANGE_ICON[props.state] ?? props.icon) : props.icon,
);
</script>

<!-- Figma "Timeline Progress Icons" (7235:16164). -->
<template>
  <span
    :role="statusLabel ? 'img' : undefined"
    :aria-label="statusLabel || undefined"
    :aria-hidden="statusLabel ? undefined : 'true'"
    :class="clsx(
      styles.root,
      styles[appearance],
      STATE_CLASS[state],
      iconType === 'state-change' && styles.stateChange,
      shape === 'square' && styles.square,
      size === 'sm' && styles.sm,
      (slots.default || dot) && styles.slot,
    )"
  >
    <slot v-if="slots.default" />
    <span v-else-if="dot" :class="clsx(styles.dot, dot === 'ink' && styles.dotInk)" />
    <IconBase v-else-if="state !== 'empty'" :icon="glyph" :size="size === 'sm' ? 14 : 16" aria-hidden="true" />
  </span>
</template>
