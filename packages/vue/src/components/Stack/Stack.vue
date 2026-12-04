<script setup lang="ts">
import { computed, type Component } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Stack/Stack.module.css';

/** Gap in px: the spacing scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64) plus the half steps blocks use (1, 2, 6, 10, 14). */
export type LayoutGap = 0 | 1 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32 | 40 | 48 | 64;
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between';

export interface StackProps {
  /** Rendered tag. Defaults to 'div'. */
  as?: string | Component;
  /** Space between children (px). Defaults to 0. */
  gap?: LayoutGap;
  /** Cross-axis alignment (`align-items`). Defaults to stretch. */
  align?: StackAlign;
  /** Main-axis distribution (`justify-content`). */
  justify?: StackJustify;
  /** `inline-flex` instead of `flex`. */
  inline?: boolean;
}

const props = withDefaults(defineProps<StackProps>(), { as: 'div', gap: 0, inline: false });

defineSlots<{
  /** Content; mirrors React `children`. */
  default?(): unknown;
}>();

const s = styles as Record<string, string | undefined>;
const classes = computed(() =>
  clsx(s.root, s[`gap-${props.gap}`], props.align && s[`align-${props.align}`], props.justify && s[`justify-${props.justify}`], props.inline && s.inline),
);
</script>

<template>
  <component :is="props.as" :class="classes">
    <slot />
  </component>
</template>
