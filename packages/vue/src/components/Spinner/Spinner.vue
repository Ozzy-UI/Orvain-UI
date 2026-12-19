<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon/Icon.vue';
import SpinnerInline, { type SpinnerInlineSize, type SpinnerShape, type SpinnerTone } from './SpinnerInline.vue';
import styles from '@orvain/styles/components/Spinner/Spinner.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enNavigationSpinner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/**
 * The loader to render.
 *   • Shapes ("busy, no number"; every `size`, `tone`): `line`, `dots`, `ring`, `arc`
 *     (`ring` and `arc` take `track`), `stopwatch` (the timer glyph turning, or the `swapIcon` slot).
 *   • `icon`: the stopwatch glyph slot, inline.
 *   • `textLoader`: a pulsing "Please wait" over the `label` (a text shimmer, not a spinner).
 * For a known amount use ProgressBar or ProgressRing.
 */
export type SpinnerType = SpinnerShape | 'textLoader' | 'icon';

/** Side of a spinner shape, in px. Dots are a quarter of it. */
export type SpinnerSize = SpinnerInlineSize;
/** @deprecated Use `SpinnerSize`. */
export type SpinnerRingSize = SpinnerSize;

export interface SpinnerProps {
  /** Which loader to render. Default `line`. */
  type?: SpinnerType;
  /** Side in px of the shape. Default `16`. A shape is inline and a status named by `label` (or
   *  `aria-label`); with `aria-hidden` it is decorative. */
  size?: SpinnerSize;
  /** Colour of the shape: `brand` (default, Brand/Content/Default) or `inherit` (the text colour). */
  tone?: SpinnerTone;
  /** `ring` / `arc`: draw the unlit part as a faint track (`--spinner-track`, the shape's colour
   *  at 30%) with a short head. Default false. */
  track?: boolean;
  /** Names the status. Shown as the big hint by `textLoader` when `footnote` is true. */
  label?: string;
  /** Shows `label` under `textLoader`. Default true. */
  footnote?: boolean;
  /** Overrides forwarded to the stopwatch's `<Icon>`.
   *  @example <Spinner type="stopwatch" :icon-props="{ strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<SpinnerProps>(), {
  type: 'line',
  tone: 'brand',
  track: false,
  footnote: true,
});
const { ariaLabel } = useAriaLabel();
const t = useMessages(enNavigationSpinner);

/** `stopwatch` override — replaces the default timer glyph (Figma Icons/timer). */
defineSlots<{
  /** Figma swapIcon — replaces the stopwatch glyph. */
  swapIcon?(): unknown;
}>();

/** The shapes (and `icon`) render inline, on their own. */
const INLINE: ReadonlySet<SpinnerType> = new Set<SpinnerType>(['line', 'dots', 'ring', 'arc', 'stopwatch', 'icon']);

/** The shape (or `icon`) to hand to SpinnerInline when `type` is one. */
const inlineType = computed(() => props.type as SpinnerShape | 'icon');

const rootClass = computed(() => clsx(styles.root, props.type === 'textLoader' && styles.pulse));

const ariaLabelValue = computed(() => ariaLabel.value ?? (props.footnote ? undefined : props.label));
</script>

<template>
  <!-- The shapes — inline, no footnote; `label` names the status, `aria-hidden` makes it decorative. -->
  <SpinnerInline
    v-if="INLINE.has(type)"
    :type="inlineType"
    :size="size ?? 16"
    :tone="tone"
    :track="track"
    :label="label"
    :icon-props="iconProps"
  >
    <template v-if="$slots.swapIcon" #swapIcon><slot name="swapIcon" /></template>
  </SpinnerInline>

  <div
    v-else
    :class="rootClass"
    role="status"
    aria-live="polite"
    :aria-label="ariaLabelValue"
  >
    <!-- Text Loader — distinct layout: small eyebrow above, big H3 hint below. -->
    <p :class="styles.eyebrow">{{ t('navigation.spinner.pleaseWait') }}</p>
    <p v-if="footnote" :class="styles.heading">{{ label }}</p>
  </div>
</template>
