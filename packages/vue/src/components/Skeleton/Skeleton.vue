<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { skeletonLength, skeletonLines, skeletonRadius } from '@orvain/utils';
import shimmer from '@orvain/styles/internal/Shimmer.module.css';
import styles from '@orvain/styles/components/Skeleton/Skeleton.module.css';

/** Figma "Intent" axis — Text / Double Text / Avatar / Card layouts. */
export type SkeletonIntent = 'text' | 'doubleText' | 'avatar' | 'card';

/** Figma "Size" axis — Lg / Md / Sm. */
export type SkeletonSize = 'lg' | 'md' | 'sm';

/** Code-only bare shapes: text bars, a disc or a box. */
export type SkeletonShape = 'text' | 'circle' | 'rect';

export interface SkeletonProps {
  /** Figma "Intent" axis — layout / composition. Ignored when `shape` is set. */
  intent?: SkeletonIntent;
  /**
   * Figma "Size" axis — bar height / avatar Ø / gaps / card height.
   * When unset, the size follows the nearest container (`container-type:
   * inline-size`): lg, md under 1024px, sm under 768px; lg with no container.
   */
  size?: SkeletonSize;
  /**
   * One bare placeholder shape instead of the `intent` layout (code only):
   * `text` bars (see `lines`), a `circle` or a `rect` box.
   */
  shape?: SkeletonShape;
  /** Width: px number or any CSS length. Default 256px (intent), 100% (text, rect), the size's avatar Ø (circle, = diameter). */
  width?: number | string;
  /** Bar height (`shape="text"` or `intent="text"`) or box height (`shape="rect"`, default 100%): px number or CSS length. */
  height?: number | string;
  /** Number of text bars (`shape="text"` or `intent="text"`); with more than one the last is shorter. Default 1. */
  lines?: number;
  /** Corner radius: px number (follows the corner scale) or CSS length. Default: the bar radius, full for circles. */
  radius?: number | string;
  /** A resting placeholder with no shimmer: a stand-in for content that is not loading (a mock page under a demo). Default false. */
  still?: boolean;
}

const props = withDefaults(defineProps<SkeletonProps>(), {
  intent: 'text',
  size: undefined,
  shape: undefined,
  width: undefined,
  height: undefined,
  lines: 1,
  radius: undefined,
  still: false,
});

const sweep = computed(() => (props.still ? undefined : shimmer.sweep));

const SIZE_CLASS: Record<SkeletonSize, string | undefined> = {
  lg: styles['size-lg'],
  md: styles['size-md'],
  sm: styles['size-sm'],
};

const INTENT_CLASS: Record<SkeletonIntent, string | undefined> = {
  text:       styles['intent-text'],
  doubleText: styles['intent-doubleText'],
  avatar:     styles['intent-avatar'],
  card:       styles['intent-card'],
};

const SHAPE_CLASS: Record<SkeletonShape, string | undefined> = {
  text:   styles['shape-text'],
  circle: styles['shape-circle'],
  rect:   styles['shape-rect'],
};

const textBars = computed(() => props.shape === 'text' || (!props.shape && props.intent === 'text'));
const count = computed(() => (textBars.value ? skeletonLines(props.lines) : 1));
const showAvatarOrCardBlock = computed(
  () => props.intent === 'avatar' || props.intent === 'card',
);
const showTrailingBar = computed(() => props.intent !== 'text');

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.shape ? SHAPE_CLASS[props.shape] : INTENT_CLASS[props.intent],
    props.shape && props.shape !== 'text' && sweep.value,
    props.size && SIZE_CLASS[props.size],
  ),
);

const rootStyle = computed(() => {
  const vars: Record<string, string> = {};
  const w = skeletonLength(props.width);
  const h = skeletonLength(props.height);
  const r = skeletonRadius(props.radius);
  if (w) vars['--skl-width'] = w;
  if (h && (textBars.value || props.shape === 'rect')) vars['--skl-h'] = h;
  if (r) vars['--skl-radius'] = r;
  return vars;
});

const barClass = (i: number) =>
  clsx(styles.bar, count.value > 1 && i === count.value - 1 && styles.lastLine, sweep.value);
</script>

<template>
  <div
    role="presentation"
    aria-hidden="true"
    :class="rootClass"
    :style="rootStyle"
    :data-intent="shape ? undefined : intent"
    :data-shape="shape"
    :data-size="size"
  >
    <template v-if="shape">
      <template v-if="shape === 'text'">
        <div v-for="i in count" :key="i" :class="barClass(i - 1)" />
      </template>
    </template>
    <template v-else>
      <!-- intent=text: `lines` bars. intent=doubleText: a top-level bar. -->
      <template v-if="intent === 'text'">
        <div v-for="i in count" :key="i" :class="barClass(i - 1)" />
      </template>
      <div v-if="intent === 'doubleText'" :class="[styles.bar, sweep]" />

      <!-- intent=avatar: circle leading the row. intent=card: image-area block. -->
      <div v-if="intent === 'avatar'" :class="[styles.circle, sweep]" />
      <div v-else-if="intent === 'card'" :class="[styles.block, sweep]" />

      <!-- intent=avatar / card: a 2-line text column (first bar + trailing bar). -->
      <div v-if="showAvatarOrCardBlock" :class="styles.textCol">
        <div :class="[styles.bar, sweep]" />
        <div v-if="showTrailingBar" :class="styles.bottom">
          <div :class="[styles.bar, sweep]" />
        </div>
      </div>

      <!-- intent=doubleText: trailing bar lives directly under root. -->
      <div v-if="intent === 'doubleText'" :class="styles.bottom">
        <div :class="[styles.bar, sweep]" />
      </div>
    </template>
  </div>
</template>
