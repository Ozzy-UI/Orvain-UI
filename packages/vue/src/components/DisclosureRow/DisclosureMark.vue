<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconChevronDown, iconPlusMinus, type IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/DisclosureRow/DisclosureMark.module.css';

/** The disclosure mark both DisclosureRow and the Accordion header draw. Place it inside the button. */
export interface DisclosureMarkProps {
  /** `chevron` turns over, `plusMinus` folds its upright away, `plusFilled` is the plus on a round ink disc. */
  kind: 'chevron' | 'plusMinus' | 'plusFilled';
  /** `soft` puts a quiet disc behind the glyph. Default `plain`. */
  face?: 'plain' | 'soft' | undefined;
  open?: boolean | undefined;
  disabled?: boolean | undefined;
  /** A still icon in place of the glyph. */
  icon?: IconSource | undefined;
  /** Glyph size in px. Default 20 for the chevron, 16 for the plus. */
  size?: number | undefined;
  /** Glyph stroke on the 24 grid. Default 1.6. */
  stroke?: number | undefined;
  /** The plain plus also turns half a circle while it folds. */
  turn?: boolean | undefined;
  /** A chevron that points along the line while closed (a mark at the start of a row). */
  along?: boolean | undefined;
}

const props = withDefaults(defineProps<DisclosureMarkProps>(), {
  face: 'plain',
  open: false,
  disabled: false,
  icon: undefined,
  size: undefined,
  stroke: 1.6,
  turn: false,
  along: false,
});
const glyph = computed(() => props.size ?? (props.kind === 'chevron' ? 20 : 16));
</script>

<template>
  <span
    :class="clsx(styles.mark, props.kind === 'plusFilled' && styles.disc, props.face === 'soft' && styles.soft, props.along && styles.along)"
    :data-open="props.open ? '' : undefined"
    :data-disabled="props.disabled ? '' : undefined"
    aria-hidden="true"
  >
    <IconBase v-if="props.icon !== undefined" :icon="props.icon" :size="glyph" :stroke-width="props.stroke" />
    <IconBase v-else-if="props.kind === 'chevron'" :icon="iconChevronDown" :size="glyph" :stroke-width="props.stroke" :class="styles.chevron" />
    <IconBase v-else :color="null" :icon="iconPlusMinus" :size="glyph" :stroke-width="props.stroke" :class="clsx(styles.plusMinus, props.turn && styles.turn)" />
  </span>
</template>
