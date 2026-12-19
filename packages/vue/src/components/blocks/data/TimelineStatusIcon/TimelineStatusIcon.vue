<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import { iconAlertTriangle, iconMinus, iconTimelineCancel, iconTimelineTick, type IconSource } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineStatusIcon/TimelineStatusIcon.module.css';

/** Figma "State" axis of Timeline Progress Icons. `active` is the current step, `success` a done one,
 *  `in-progress` the warning look. */
export type TimelineStatusIconState =
  | 'empty'
  | 'default'
  | 'active'
  | 'in-progress'
  | 'error'
  | 'success'
  | 'cancelled';
/** Look of the tile: `border` (default) is a surface tile with a hairline edge where the state calls for one;
 *  `soft` drops every stroke and fills the tile with the softer surface.
 *  `tint` is the old name of `soft` and `solid` is mapped to it too (the solid fill is gone). */
export type TimelineStatusIconAppearance = 'border' | 'soft' | 'tint' | 'solid';

/** Node shape: the Figma `circle` or a rounded `square` (Timeline Events). */
export type TimelineStatusIconShape = 'circle' | 'square';
/** Node size: `md` 32px with a 16px glyph (Figma) or `sm` 24px with a 14px glyph. */
export type TimelineStatusIconSize = 'sm' | 'md';

export interface TimelineStatusIconProps {
  /** Figma "State". Default `empty` (the Figma default variant). */
  state?: TimelineStatusIconState;
  /** Look of the tile. Default `border`. */
  appearance?: TimelineStatusIconAppearance;
  /** The glyph drawn in the node. There is no default glyph: without an icon (and without a slot)
   *  the node is empty, and the current (`active`) node draws a small neutral centre mark. */
  icon?: IconSource;
  /** Spoken status. When set the icon is `role="img"` with this name;
   *  otherwise it is decorative (`aria-hidden`). */
  statusLabel?: string;
  /** Default `circle`. */
  shape?: TimelineStatusIconShape;
  /** Default `md`. */
  size?: TimelineStatusIconSize;
}

defineSlots<{
  /** A free node: an avatar or a logo tile drawn in place of the glyph. */
  default?: () => unknown;
}>();
const slots = useSlots();

const props = withDefaults(defineProps<TimelineStatusIconProps>(), {
  state: 'empty',
  appearance: 'border',
  icon: undefined,
  statusLabel: undefined,
  shape: 'circle',
  size: 'md',
});

/** Without an icon, a state that carries meaning still shows its glyph, so colour is never the only signal. */
const STATE_GLYPH: Partial<Record<TimelineStatusIconState, IconSource>> = {
  success: iconTimelineTick,
  error: iconTimelineCancel,
  'in-progress': iconAlertTriangle,
  cancelled: iconMinus,
};
const glyph = computed(() => props.icon ?? STATE_GLYPH[props.state]);

const STATE_CLASS: Record<TimelineStatusIconState, string | undefined> = {
  empty: undefined,
  default: undefined,
  active: styles.active,
  'in-progress': styles.inProgress,
  error: styles.error,
  success: styles.success,
  cancelled: styles.cancelled,
};
</script>

<!-- Figma "Timeline Progress Icons" (7235:16164): the node of the Timeline family, set by props only. -->
<template>
  <span
    :role="statusLabel ? 'img' : undefined"
    :aria-label="statusLabel || undefined"
    :aria-hidden="statusLabel ? undefined : 'true'"
    :class="clsx(
      styles.root,
      appearance !== 'border' && styles.soft,
      STATE_CLASS[state],
      shape === 'square' && styles.square,
      size === 'sm' && styles.sm,
      slots.default && styles.slot,
    )"
  >
    <slot v-if="slots.default" />
    <IconBase v-else-if="glyph" :icon="glyph" :size="size === 'sm' ? 14 : 16" aria-hidden="true" />
    <span v-else-if="state === 'active'" :class="styles.mark" />
  </span>
</template>
