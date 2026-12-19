<script setup lang="ts">
import { computed, type Component } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Heading/Heading.module.css';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** Font weight; `light` for big display titles. */
export type HeadingWeight = 'light' | 'regular' | 'medium' | 'semiBold' | 'bold';
export type HeadingTone = 'primary' | 'secondary' | 'muted' | 'inverted' | 'onFill' | 'brand' | 'inherit';
export type HeadingAlign = 'left' | 'center' | 'right';
/** `display`: the marketing hero title, above H1 (48 / 64 / 80). `h1`–`h6`: the responsive type scale. Numbers: fixed card, panel and dialog title sizes (px). */
export type HeadingSize = 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 14 | 16 | 18 | 20 | 24;
/** Line height: `tight` (default), `none`, `snug`, `normal`, or a fixed line box in px. */
export type HeadingLeading = 'tight' | 'none' | 'snug' | 'normal' | 18 | 20 | 22 | 24 | 28;

export interface HeadingProps {
  /** Semantic heading level (h1–h6). Defaults to 2. */
  level?: HeadingLevel;
  /** Override the rendered tag. Defaults to `h{level}`. */
  as?: string | Component;
  /** Size, independent of the level. Defaults to the level's type-scale step (`h{level}`). */
  size?: HeadingSize;
  weight?: HeadingWeight;
  tone?: HeadingTone;
  align?: HeadingAlign;
  leading?: HeadingLeading;
  /** Drop the default -0.01em tracking. */
  tracking?: 'default' | 'none';
  /** Big marketing titles: tighter lines and letters. */
  display?: boolean;
  /** One line, cut with an ellipsis. */
  truncate?: boolean;
  /** Show at most this many lines, the last one cut with an ellipsis. */
  lines?: 2 | 3;
  /** Adds `text-wrap: balance` for marketing headlines. */
  balance?: boolean;
}

const props = withDefaults(defineProps<HeadingProps>(), {
  level: 2,
  weight: 'bold',
  tone: 'primary',
  display: false,
  truncate: false,
  balance: false,
});

defineSlots<{
  /** Content; mirrors React `children`. */
  default?(): unknown;
}>();

const s = styles as Record<string, string | undefined>;
const tag = computed(() => props.as ?? `h${props.level}`);
const classes = computed(() =>
  clsx(
    s.root,
    s[`size-${props.size ?? `h${props.level}`}`],
    s[`weight-${props.weight}`],
    s[`tone-${props.tone}`],
    props.leading && props.leading !== 'tight' && s[`leading-${props.leading}`],
    props.tracking === 'none' && s['tracking-none'],
    props.display && s.display,
    props.truncate && s.truncate,
    props.lines && s.clamp,
    props.lines && s[`lines-${props.lines}`],
    props.align && s[`align-${props.align}`],
    props.balance && s.balance,
  ),
);
</script>

<template>
  <component :is="tag" :class="classes">
    <slot />
  </component>
</template>
