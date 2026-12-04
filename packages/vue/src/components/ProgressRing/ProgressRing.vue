<script setup lang="ts">
import { computed } from 'vue';
import styles from '@orvain/styles/components/ProgressRing/ProgressRing.module.css';
import { progressRingFraction } from '@orvain/utils';
import Text from '../Text/Text.vue';

defineOptions({ inheritAttrs: false });

/** Arc colour: `brand` (default, ProgressBar's fill) or `ink` (the primary content colour). */
export type ProgressRingIntent = 'brand' | 'ink';

/**
 * ProgressRing — a track and a round-capped arc that fills with `value`, in the
 * brand colour (or `intent="ink"`), green once full; `showValue` centres the
 * percentage over it. `half` draws a gauge over the top. Decorative (`aria-hidden`)
 * unless it has a `label`, when it is a `progressbar`. Size it with CSS on the
 * svg (the arc starts at three o'clock: turn the svg to start elsewhere);
 * colour it with `--progress-ring-track`, `--progress-ring-value` and
 * `--progress-ring-complete`; time it with `--progress-ring-transition`.
 */
export interface ProgressRingProps {
  /** How far along, from 0 to `max`. Clamped for display. */
  value: number;
  /** The value of a full ring. Default 100; at 0 the ring shows empty. */
  max?: number;
  /** The svg box in user units (the viewBox side; with `half`, its width). Default 16. */
  size?: number;
  /** The circle's radius. Default: the box less the stroke, halved. */
  radius?: number;
  /** The arc's stroke. Default 2. */
  strokeWidth?: number;
  /** The track's stroke. Default the arc's. */
  trackWidth?: number;
  /** A half ring (a gauge): track and arc run over the top, from nine o'clock to three. The box is `size` wide and half as tall, plus half the stroke. */
  half?: boolean;
  /** Names the ring for assistive tech: it becomes a `progressbar` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Without it the ring is decorative (`aria-hidden`). */
  label?: string;
  /** With `label`: the value in words ("3 of 8 steps"), as `aria-valuetext`. */
  valueText?: string;
  /** Arc colour: `brand` (default, ProgressBar's fill) or `ink` (the primary content colour). `--progress-ring-value` wins over both. */
  intent?: ProgressRingIntent;
  /** Shows the rounded percentage centred over the ring (Text, numeric). The svg is then wrapped in a box of its size. Default false. */
  showValue?: boolean;
}

const props = withDefaults(defineProps<ProgressRingProps>(), { max: 100, size: 16, strokeWidth: 2, half: false, intent: 'brand', showValue: false });
defineSlots<{
  /** Extra svg content in the same box, drawn over the arc (a stop square). */
  default?: () => unknown;
}>();
const r = computed(() => props.radius ?? (props.size - props.strokeWidth) / 2);
const f = computed(() => progressRingFraction(props.value, props.max));
const cx = computed(() => props.size / 2);
const tw = computed(() => props.trackWidth ?? props.strokeWidth);
const len = computed(() => (props.half ? Math.PI : 2 * Math.PI) * r.value);
const d = computed(() => `M ${cx.value - r.value} ${cx.value} A ${r.value} ${r.value} 0 0 1 ${cx.value + r.value} ${cx.value}`);
const viewBox = computed(() => (props.half ? `0 0 ${props.size} ${cx.value + Math.max(props.strokeWidth, tw.value) / 2}` : `0 0 ${props.size} ${props.size}`));
const percent = computed(() => Math.round(f.value * 100));
const a11y = computed(() =>
  props.label
    ? { role: 'progressbar', 'aria-label': props.label, 'aria-valuenow': Math.max(0, Math.min(props.max, props.value)), 'aria-valuemin': 0, 'aria-valuemax': props.max, 'aria-valuetext': props.valueText }
    : { 'aria-hidden': 'true' as const },
);
</script>

<template>
  <span v-if="props.showValue" :class="styles.withValue">
    <svg :viewBox="viewBox" :data-half="props.half ? '' : undefined" :data-intent="props.intent === 'ink' ? 'ink' : undefined" v-bind="{ ...$attrs, ...a11y }">
      <template v-if="props.half">
        <path :class="styles.track" :d="d" fill="none" :stroke-width="tw" stroke-linecap="round" />
        <path
          :class="styles.value"
          :data-complete="f >= 1 ? '' : undefined"
          :d="d"
          fill="none"
          :stroke-width="props.strokeWidth"
          stroke-linecap="round"
          :stroke-dasharray="len"
          :stroke-dashoffset="len * (1 - f)"
        />
      </template>
      <template v-else>
        <circle :class="styles.track" :cx="cx" :cy="cx" :r="r" fill="none" :stroke-width="tw" />
        <circle
          :class="styles.value"
          :data-complete="f >= 1 ? '' : undefined"
          :cx="cx"
          :cy="cx"
          :r="r"
          fill="none"
          :stroke-width="props.strokeWidth"
          stroke-linecap="round"
          :stroke-dasharray="len"
          :stroke-dashoffset="len * (1 - f)"
        />
      </template>
      <slot />
    </svg>
    <Text as="span" :size="12" weight="medium" numeric tone="primary" leading="none" aria-hidden="true">{{ percent }}%</Text>
  </span>
  <svg v-else :viewBox="viewBox" :data-half="props.half ? '' : undefined" :data-intent="props.intent === 'ink' ? 'ink' : undefined" v-bind="{ ...$attrs, ...a11y }">
    <template v-if="props.half">
      <path :class="styles.track" :d="d" fill="none" :stroke-width="tw" stroke-linecap="round" />
      <path
        :class="styles.value"
        :data-complete="f >= 1 ? '' : undefined"
        :d="d"
        fill="none"
        :stroke-width="props.strokeWidth"
        stroke-linecap="round"
        :stroke-dasharray="len"
        :stroke-dashoffset="len * (1 - f)"
      />
    </template>
    <template v-else>
      <circle :class="styles.track" :cx="cx" :cy="cx" :r="r" fill="none" :stroke-width="tw" />
      <circle
        :class="styles.value"
        :data-complete="f >= 1 ? '' : undefined"
        :cx="cx"
        :cy="cx"
        :r="r"
        fill="none"
        :stroke-width="props.strokeWidth"
        stroke-linecap="round"
        :stroke-dasharray="len"
        :stroke-dashoffset="len * (1 - f)"
      />
    </template>
    <slot />
  </svg>
</template>
