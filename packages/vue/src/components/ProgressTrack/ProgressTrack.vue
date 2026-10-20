<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconDropletBlend } from '@orvain/icons';
import styles from '@orvain/styles/components/ProgressTrack/ProgressTrack.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma Type 01 to 05. */
export type ProgressTrackVariant = 'segments' | 'stripes' | 'marker' | 'droplet' | 'steps';
export type ProgressTrackTone = 'success' | 'warning' | 'error';

export interface ProgressTrackProps {
  /** Figma "Type": 01 segments, 02 stripes, 03 marker, 04 droplet, 05 steps. */
  variant?: ProgressTrackVariant;
  /** Progress in percent, 0 to 100. Clamped. Figma states: Empty 0, Entry about 20, Half about 55, Full 100. */
  value?: number;
  /** Fill colour of the segments and stripes variants. Figma draws success. */
  tone?: ProgressTrackTone;
  /** Hide from assistive tech (use when a parent exposes the value). */
  decorative?: boolean;
}

const props = withDefaults(defineProps<ProgressTrackProps>(), {
  variant: 'segments',
  value: 0,
  tone: 'success',
  decorative: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

defineSlots<{
  /** `droplet`: overrides the droplet glyph on the fill. */
  icon?(): unknown;
}>();

const SEGMENT_COUNT = 20;
const STEP_COUNT = 5;

const VARIANT_CLASS: Record<ProgressTrackVariant, string | undefined> = {
  segments: styles.segments,
  stripes: styles.stripes,
  marker: styles.marker,
  droplet: styles.droplet,
  steps: styles.steps,
};

const TONE_CLASS: Record<ProgressTrackTone, string | undefined> = {
  success: undefined,
  warning: styles.toneWarning,
  error: styles.toneError,
};

const v = computed(() =>
  Number.isFinite(props.value) ? Math.min(100, Math.max(0, props.value)) : 0,
);
const rootClass = computed(() =>
  clsx(styles.root, VARIANT_CLASS[props.variant], TONE_CLASS[props.tone]),
);
const rootStyle = computed(() => ({ '--pbi-value': v.value }));

const segments = computed(() => {
  const lit = Math.round((v.value / 100) * SEGMENT_COUNT);
  return Array.from({ length: SEGMENT_COUNT }, (_, i) => i < lit);
});

const dots = computed(() => {
  const first = 4.01;
  const last = 100 - 3.68;
  return Array.from(
    { length: STEP_COUNT },
    (_, i) => first + ((last - first) * i) / (STEP_COUNT - 1) < v.value,
  );
});
</script>

<template>
  <div
    :class="rootClass"
    :style="rootStyle"
    :data-variant="variant"
    :aria-hidden="decorative ? true : undefined"
    :role="decorative ? undefined : 'progressbar'"
    :aria-valuenow="decorative ? undefined : v"
    :aria-valuemin="decorative ? undefined : 0"
    :aria-valuemax="decorative ? undefined : 100"
    :aria-label="decorative ? undefined : ariaLabel"
    v-bind="restAttrs()"
  >
    <template v-if="variant === 'segments'">
      <span v-for="(on, i) in segments" :key="i" :class="clsx(styles.segment, on && styles.segmentOn)" />
    </template>
    <div v-else-if="variant === 'stripes' && v > 0" :class="styles.fill" />
    <div v-else-if="variant === 'marker' && v > 0" :class="styles.fill">
      <span :class="styles.markerBar" />
    </div>
    <div v-else-if="variant === 'droplet' && v > 0" :class="styles.fill">
      <span :class="styles.tile">
        <slot name="icon">
          <IconBase :icon="iconDropletBlend" :size="20" :stroke-width="1.5" aria-hidden="true" />
        </slot>
      </span>
    </div>
    <template v-else-if="variant === 'steps'">
      <div v-if="v > 0" :class="styles.fill">
        <span :class="styles.thumb" />
      </div>
      <div :class="styles.dots">
        <span v-for="(passed, i) in dots" :key="i" :class="clsx(styles.dot, passed && styles.dotPassed)" />
      </div>
    </template>
  </div>
</template>
