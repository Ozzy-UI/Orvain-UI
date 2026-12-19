<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { chartFillVars, type ChartPaint, type ChartTexture } from '@orvain/utils';
import tex from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartReference/ChartReference.module.css';

/**
 * The band of a ChartReference: the paint's soft tint plus a shared texture. The tag
 * comes in as the default slot (ChartReference draws it): the band shares the texture
 * stylesheet with the bars, and must not pull Badge's CSS in front of it.
 */
const props = defineProps<{
  /** Start and end, 0–1 along the plot. */
  from: number;
  to: number;
  /** Spans plot columns (left to right) instead of rows (bottom to top). */
  columns: boolean;
  texture: ChartTexture;
  color: ChartPaint;
}>();

defineSlots<{ default?: () => unknown }>();

const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: tex.hatch,
  stripes: tex.stripes,
  dots: tex.dots,
  gradient: tex.gradient,
};

const rootClass = computed(() =>
  clsx(
    styles.root,
    styles.band,
    props.columns ? styles.bandCategory : styles.bandValue,
    TEXTURE_CLASS[props.texture],
  ),
);
const vars = computed(() => ({
  ...chartFillVars(props.color),
  '--ref-from': String(props.from),
  '--ref-to': String(props.to),
}));
</script>

<template>
  <div :class="rootClass" :style="vars">
    <slot />
  </div>
</template>
