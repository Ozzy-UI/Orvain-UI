<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { clsx } from 'clsx';
import { iconLoaderTimer } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import styles from '@orvain/styles/components/Spinner/SpinnerInline.module.css';

/** The five "busy, no number" shapes. */
export type SpinnerShape = 'line' | 'dots' | 'ring' | 'arc' | 'stopwatch';
/** The shapes, plus `icon` (the former name of `stopwatch`). */
export type SpinnerInlineType = SpinnerShape | 'icon';
/** Side of a spinner shape, in px. Dots are a quarter of it. */
export type SpinnerInlineSize = 8 | 12 | 14 | 16 | 18 | 20 | 24 | 40;
/** Colour of a spinner shape: `brand` (Brand/Content/Default) or `inherit` (the text colour). */
export type SpinnerTone = 'brand' | 'inherit';

/** Internal: the shapes that `Spinner` renders. Light consumers (FlatButton, blocks) import it
 *  directly so they skip the legacy loader types; they keep `tone="inherit"` (the default here). */
export interface SpinnerInlineProps {
  type: SpinnerInlineType;
  size?: SpinnerInlineSize;
  track?: boolean;
  /** Default `inherit` (the text colour); `Spinner` passes `brand`. */
  tone?: SpinnerTone;
  /** Names the status; ignored with `aria-hidden`. */
  label?: string;
  /** `stopwatch`: overrides forwarded to the default timer glyph. */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<SpinnerInlineProps>(), { size: 16, track: false, tone: 'inherit' });
defineSlots<{
  /** `stopwatch`: the glyph that turns (default the timer). */
  swapIcon?(): unknown;
}>();
/** The eight spokes of `line` (a 48-unit box): one lit, the rest the track. */
const SPOKES = [0, 1, 2, 3, 4, 5, 6, 7];
/** The lit spoke: i=6 → rotate(270deg) → nine o'clock (Figma 7112:24361). */
const LINE_HEAD = 6;
const attrs = useAttrs();
// With aria-hidden the spinner is decorative: no status role.
const hidden = computed(() => attrs['aria-hidden'] === true || attrs['aria-hidden'] === 'true');
const ariaLabelAttr = computed(() => attrs['aria-label'] as string | undefined);
const shape = computed<SpinnerShape>(() => (props.type === 'icon' ? 'stopwatch' : props.type));
const cls = computed(() => clsx(styles.inline, shape.value === 'dots' && styles['type-dots'], props.track && styles.track));
</script>

<template>
  <span
    :class="cls"
    :role="hidden ? undefined : 'status'"
    :aria-live="hidden ? undefined : 'polite'"
    :aria-label="hidden ? undefined : (ariaLabelAttr ?? label)"
    :data-type="type"
    :data-shape="shape"
    :data-size="size"
    :data-tone="tone"
  >
    <svg v-if="shape === 'line'" :class="styles.lineSvg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect
        v-for="i in SPOKES"
        :key="i"
        :class="i === LINE_HEAD ? styles.lineHead : styles.lineSpoke"
        :x="22"
        :y="0"
        :width="4"
        :height="12"
        :rx="2"
        :transform="`rotate(${i * 45} 24 24)`"
      />
    </svg>
    <span v-else-if="shape === 'ring'" :class="styles.ringShape" aria-hidden="true" />
    <svg v-else-if="shape === 'arc'" :class="styles.arcSvg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle v-if="track" :class="styles.arcTrack" :cx="12" :cy="12" :r="9" />
      <circle :class="styles.arcHead" :cx="12" :cy="12" :r="9" :pathLength="100" transform="rotate(-90 12 12)" />
    </svg>
    <template v-else-if="shape === 'dots'">
      <span v-for="i in 3" :key="i" :class="styles.dot" aria-hidden="true" />
    </template>
    <span v-else :class="styles.iconSpin" aria-hidden="true">
      <slot name="swapIcon">
        <IconBase :icon="iconLoaderTimer" :size="size" v-bind="iconProps ?? {}" />
      </slot>
    </span>
  </span>
</template>
