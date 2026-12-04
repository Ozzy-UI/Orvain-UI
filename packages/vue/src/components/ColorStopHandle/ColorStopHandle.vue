<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/ColorStopHandle/ColorStopHandle.module.css';

/** `circle`: a round handle on a stop bar or a gradient canvas. `pin`: a rounded square with a point, under a gradient track. */
export type ColorStopHandleShape = 'circle' | 'pin';
/** `sm` 20px, `md` 24px. */
export type ColorStopHandleSize = 'sm' | 'md';

export interface ColorStopHandleProps {
  /** The stop colour that fills the handle: any CSS colour (`#3E7BFA`, `rgb(…)`, `oklch(…)`). */
  color: string;
  /** Handle shape (default `circle`). */
  shape?: ColorStopHandleShape;
  /** Handle size (default `md`, 24px). */
  size?: ColorStopHandleSize;
  /** The stop being edited: an ink ring and `aria-current="true"`. */
  selected?: boolean;
}

const props = withDefaults(defineProps<ColorStopHandleProps>(), {
  shape: 'circle',
  size: 'md',
  selected: false,
});

const SHAPE_CLASS: Record<ColorStopHandleShape, string | undefined> = {
  circle: styles.shapeCircle,
  pin: styles.shapePin,
};

const SIZE_CLASS: Record<ColorStopHandleSize, string | undefined> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * ColorStopHandle: a handle filled with a colour that marks one stop on a
 * gradient. Renders a `<button type="button">`; name it with `aria-label`.
 * Only the handle: the block places it through `style` or `class` and keeps
 * its own drag and key logic, so pointer and key listeners, `role`
 * (`slider` with its `aria-value*`), `data-*` and `disabled` fall through
 * to the button.
 */
const classes = computed(() =>
  clsx(styles.root, SHAPE_CLASS[props.shape], SIZE_CLASS[props.size], props.selected && styles.selected),
);
const fill = computed(() => ({ '--color-stop-handle-fill': props.color }));
</script>

<template>
  <button type="button" :class="classes" :style="fill" :aria-current="selected ? 'true' : undefined" />
</template>
