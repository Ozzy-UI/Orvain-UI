<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon/Icon.vue';
import ProgressBar from '../ProgressBar/ProgressBar.vue';
import ProgressRing from '../ProgressRing/ProgressRing.vue';
import SpinnerInline, { type SpinnerInlineSize, type SpinnerShape, type SpinnerTone } from './SpinnerInline.vue';
import styles from '@orvain/styles/components/Spinner/Spinner.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enNavigationSpinner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/** Odometer digit pitch (Figma "Countdown" 7123:3380): each digit is a 36.4px
 *  H3 line stacked with mb −7px, so neighbours sit 29.4px apart. The masked
 *  window is 3 digits tall (88.2px) so the previous/next digits show
 *  above/below, faded. */
const ODO_DIGIT_H = 29.4;
/** Digits DECREASING downward (…6,5,4…) so the higher digit sits above and the
 *  lower below — matching Figma — while a count-up rolls the strip downward.
 *  Padded with a leading 0 and trailing 9 so the 9↔0 / tens carry stays seamless. */
const ODO_DIGITS = [0, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 9];
/** Centre the continuous ones digit in the window: H·ones − 9H (strip index 10
 *  holds the ones-0 digit; the window's middle slot is index 1). */
const ODO_OFFSET_BASE = 9 * ODO_DIGIT_H;
/** Count-up of the Percentage Indicator: 700ms, ease-out quartic (the motion rule for counters). */
const COUNT_DURATION = 700;

/**
 * The loader to render.
 *   • Shapes ("busy, no number"; every `size`, `tone`): `line`, `dots`, `ring`, `arc`
 *     (`ring` and `arc` take `track`), `stopwatch` (the timer glyph turning, or the `swapIcon` slot).
 *   • `textLoader`: a pulsing "Please wait" over the `label` (a text shimmer, not a spinner).
 *   • Deprecated aliases of a shape: `spinnerV1` → `line`, `spinnerV2` → `dots`,
 *     `spinnerV3` → `ring` with `track`, `animatedIcon` / `icon` → `stopwatch`. The first four
 *     keep their column with the `footnote` under a 40px shape.
 *   • Deprecated progress types (use ProgressBar / ProgressRing): `progressBar` (ProgressBar),
 *     `progressCircle` (ProgressRing), `progressHybridCircle` (ProgressRing `showValue`),
 *     `percentageIndicator` (a rolling percentage).
 */
export type SpinnerType =
  | SpinnerShape
  | 'textLoader'
  | 'spinnerV1'
  | 'spinnerV2'
  | 'spinnerV3'
  | 'animatedIcon'
  | 'icon'
  | 'progressBar'
  | 'progressCircle'
  | 'progressHybridCircle'
  | 'percentageIndicator';

/** Side of a spinner shape, in px. Dots are a quarter of it. */
export type SpinnerSize = SpinnerInlineSize;
/** @deprecated Use `SpinnerSize`. */
export type SpinnerRingSize = SpinnerSize;

export interface SpinnerProps {
  /** Which loader to render. Default `line`. */
  type?: SpinnerType;
  /** Side in px of the shape. Default `16` (`40` for the legacy `spinnerV1` / `spinnerV2` /
   *  `spinnerV3` / `animatedIcon`). A shape is inline and a status named by `label` (or
   *  `aria-label`); with `aria-hidden` it is decorative. */
  size?: SpinnerSize;
  /** Colour of the shape: `brand` (default, Brand/Content/Default) or `inherit` (the text colour). */
  tone?: SpinnerTone;
  /** `ring` / `arc`: draw the unlit part as a faint track (`--spinner-track`, the shape's colour
   *  at 30%) with a short head. Default false. */
  track?: boolean;
  /** Names the status. Shown as the footnote by `textLoader` (the big H3), the legacy big
   *  loaders and the progress types when `footnote` is true. */
  label?: string;
  /** Shows `label` under `textLoader`, the legacy big loaders and the progress types. Default true. */
  footnote?: boolean;
  /**
   * Determinate progress, 0–100, for the deprecated progress types. Ignored by the shapes.
   */
  value?: number;
  /** Overrides forwarded to the stopwatch's `<Icon>`.
   *  @example <Spinner type="stopwatch" :icon-props="{ strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<SpinnerProps>(), {
  type: 'line',
  tone: 'brand',
  track: false,
  footnote: true,
  value: 60,
});
const { ariaLabel } = useAriaLabel();
const t = useMessages(enNavigationSpinner);

/** `stopwatch` override — replaces the default timer glyph (Figma Icons/timer). */
defineSlots<{
  /** Figma swapIcon — replaces the stopwatch glyph. */
  swapIcon?(): unknown;
}>();

/** The deprecated big loaders: each is now a shape, kept in its column over the footnote. */
const LEGACY: Partial<Record<SpinnerType, SpinnerShape>> = {
  spinnerV1: 'line',
  spinnerV2: 'dots',
  spinnerV3: 'ring',
  animatedIcon: 'stopwatch',
};
/** The legacy big loaders draw their shape at 40px unless `size` is set. */
const LEGACY_SIZE: SpinnerSize = 40;

/** The shapes (and `icon`) render inline, on their own. */
const INLINE: ReadonlySet<SpinnerType> = new Set<SpinnerType>(['line', 'dots', 'ring', 'arc', 'stopwatch', 'icon']);

const DETERMINATE: ReadonlySet<SpinnerType> = new Set<SpinnerType>([
  'progressBar',
  'progressCircle',
  'progressHybridCircle',
  'percentageIndicator',
]);

const TYPE_CLASS: Partial<Record<SpinnerType, string>> = {
  progressBar: styles['type-progressBar'],
  percentageIndicator: styles['type-percentageIndicator'],
};

const legacy = computed(() => LEGACY[props.type]);
/** The shape (or `icon`) to hand to SpinnerInline when `type` is one. */
const inlineType = computed(() => props.type as SpinnerShape | 'icon');

const v = computed(() => Math.max(0, Math.min(100, props.value)));
const determinate = computed(() => DETERMINATE.has(props.type));

// Percentage Indicator count-up — rAF-driven (700ms, ease-out quartic) so the rolling
// ones digit moves continuously; honours prefers-reduced-motion by snapping.
const displayed = ref(0);
let raf: number | undefined;
let from = 0;

function animateTo(target: number) {
  if (raf) cancelAnimationFrame(raf);
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    displayed.value = target;
    from = target;
    return;
  }
  const f = from;
  const start = window.performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / COUNT_DURATION);
    const eased = 1 - Math.pow(1 - t, 4);
    displayed.value = f + (target - f) * eased;
    if (t < 1) {
      raf = requestAnimationFrame(tick);
    } else {
      from = target;
    }
  };
  raf = requestAnimationFrame(tick);
}

onMounted(() => {
  if (props.type === 'percentageIndicator') animateTo(v.value);
});
watch([v, () => props.type], () => {
  if (props.type === 'percentageIndicator') animateTo(v.value);
});
onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf);
});

const odoOnes = computed(() => displayed.value % 10);
const odoTens = computed(() => Math.floor(displayed.value / 10));
const odoPrefix = computed(() => (odoTens.value > 0 ? String(odoTens.value) : ''));
const odoOffset = computed(() => ODO_DIGIT_H * odoOnes.value - ODO_OFFSET_BASE);

const rootClass = computed(() =>
  clsx(
    styles.root,
    TYPE_CLASS[props.type],
    props.type === 'textLoader' && styles.pulse,
  ),
);

// a11y: determinate → progressbar (named, with valuenow); indeterminate →
// status/live region. Name is always present (visible label, or `label`
// fallback when the footnote is hidden / for progressbar).
const ariaLabelValue = computed(() =>
  determinate.value
    ? ariaLabel.value ?? props.label
    : ariaLabel.value ?? (props.footnote ? undefined : props.label),
);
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

  <!-- Deprecated big loaders — their shape at 40px, in the column over the footnote. -->
  <div
    v-else-if="legacy"
    :class="rootClass"
    :data-type="type"
    role="status"
    aria-live="polite"
    :aria-label="ariaLabelValue"
  >
    <SpinnerInline
      :type="legacy"
      :size="size ?? LEGACY_SIZE"
      :tone="tone"
      :track="type === 'spinnerV3' || track"
      :icon-props="iconProps"
      aria-hidden="true"
    >
      <template v-if="$slots.swapIcon" #swapIcon><slot name="swapIcon" /></template>
    </SpinnerInline>
    <p v-if="footnote" :class="styles.footnote">{{ label }}</p>
  </div>

  <!-- Deprecated progressBar: the library ProgressBar is the named progressbar. -->
  <div v-else-if="type === 'progressBar'" :class="rootClass">
    <ProgressBar :value="v" :aria-label="ariaLabel ?? label" />
    <p v-if="footnote" :class="styles.footnote">{{ label }}</p>
  </div>

  <div
    v-else-if="type === 'textLoader'"
    :class="rootClass"
    role="status"
    aria-live="polite"
    :aria-label="ariaLabelValue"
  >
    <!-- Text Loader — distinct layout: small eyebrow above, big H3 hint below. -->
    <p :class="styles.eyebrow">{{ t('navigation.spinner.pleaseWait') }}</p>
    <p v-if="footnote" :class="styles.heading">{{ label }}</p>
  </div>

  <div
    v-else
    :class="rootClass"
    :role="determinate ? 'progressbar' : 'status'"
    :aria-live="determinate ? undefined : 'polite'"
    :aria-label="ariaLabelValue"
    :aria-valuemin="determinate ? 0 : undefined"
    :aria-valuemax="determinate ? 100 : undefined"
    :aria-valuenow="determinate ? v : undefined"
  >
    <!-- Progress Circle / Hybrid Circle (deprecated) — the library ProgressRing at the loader's 48px. -->
    <ProgressRing
      v-if="type === 'progressCircle' || type === 'progressHybridCircle'"
      :class="styles.ring"
      :value="v"
      :size="48"
      :radius="20.64"
      :stroke-width="6.72"
      :show-value="type === 'progressHybridCircle'"
      focusable="false"
    />

    <!-- Percentage Indicator — static prefix + rolling ones digit + "%". -->
    <div v-else-if="type === 'percentageIndicator'" :class="styles.numberRow" aria-hidden="true">
      <span v-if="odoPrefix" :class="styles.heading">{{ odoPrefix }}</span>
      <span :class="styles.odoWindow">
        <span :class="styles.odoStrip" :style="{ transform: `translateY(${odoOffset}px)` }">
          <span v-for="(d, i) in ODO_DIGITS" :key="i" :class="styles.odoDigit">{{ d }}</span>
        </span>
      </span>
      <span :class="styles.heading">%</span>
    </div>

    <p v-if="footnote" :class="styles.footnote">{{ label }}</p>
  </div>
</template>
