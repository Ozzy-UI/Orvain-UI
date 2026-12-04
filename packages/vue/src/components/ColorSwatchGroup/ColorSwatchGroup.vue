<script setup lang="ts">
import { computed, useAttrs, type CSSProperties } from 'vue';
import { clsx } from 'clsx';
import { walkIndex } from '@orvain/utils';
import styles from '@orvain/styles/components/ColorSwatchGroup/ColorSwatchGroup.module.css';

/** Space between the swatches: `xs` 4px, `sm` 6px, `md` 8px, `lg` 10px. */
export type ColorSwatchGroupGap = 'xs' | 'sm' | 'md' | 'lg';

export interface ColorSwatchGroupProps {
  /** Swatches per line. Set: a grid of equal columns with each swatch centred in
   *  its cell (a ramp of nine tones). Unset: one row that wraps. The Up and Down
   *  arrows move by this many swatches. */
  columns?: number;
  /** Space between the swatches. @default 'md' */
  gap?: ColorSwatchGroupGap;
  /** The arrows go round from the last swatch to the first and back. @default true */
  wrap?: boolean;
  /** No layout of its own: the children bring their rows (several ramps with
   *  headings, a palette with its own grid). The group keeps the role and the
   *  keys; `columns` then only steers the Up and Down arrows. @default false */
  bare?: boolean;
}

/**
 * ColorSwatchGroup: a row or grid of Color Swatch radios that works as one
 * control.
 *
 * Role: `radiogroup` (name it with `aria-label` or `aria-labelledby`). Give
 * every swatch the same `name` and mark the chosen one `checked`. The arrow
 * keys move focus to the next swatch (Left / Right by one, Up / Down by a
 * line), Home and End jump to the ends, and `move` tells you which swatch to
 * pick. A key your own `@keydown` already took (it stopped the default) is
 * left alone.
 */
const props = withDefaults(defineProps<ColorSwatchGroupProps>(), {
  columns: undefined,
  gap: 'md',
  wrap: true,
  bare: false,
});
defineSlots<{ default?: () => unknown }>();
const emit = defineEmits<{
  /** An arrow key, Home or End moved to another swatch: its place in the group (0 is the first). Pick that swatch here. */
  (e: 'move', index: number): void;
}>();
// The parent's `@keydown` has to run before the group's own handler, so it is called by hand.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const restAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== 'onKeydown'));

const GAP_CLASS: Record<ColorSwatchGroupGap, string | undefined> = {
  xs: styles.gapXs,
  sm: styles.gapSm,
  md: undefined,
  lg: styles.gapLg,
};

const rootClass = computed(() =>
  clsx(!props.bare && styles.root, !props.bare && props.columns != null && styles.grid, !props.bare && GAP_CLASS[props.gap]),
);
const rootStyle = computed<CSSProperties | undefined>(() =>
  !props.bare && props.columns != null ? ({ '--cmp-columns': String(props.columns) } as CSSProperties) : undefined,
);

function onKeyDown(event: KeyboardEvent): void {
  const own = attrs.onKeydown as ((e: KeyboardEvent) => void) | ((e: KeyboardEvent) => void)[] | undefined;
  if (Array.isArray(own)) own.forEach((fn) => fn(event));
  else own?.(event);
  if (event.defaultPrevented) return;
  const current = (event.target as HTMLElement).closest('input');
  if (!current) return;
  const radios = Array.from(
    (event.currentTarget as HTMLElement).querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)'),
  );
  const index = radios.indexOf(current);
  if (index < 0) return;
  // One line: Up and Down move by one, like Left and Right.
  const cols = props.columns && radios.length > props.columns ? props.columns : 1;
  const next = walkIndex(event.key, index, radios.length, { cols, wrap: props.wrap });
  if (next == null) return;
  event.preventDefault();
  if (next === index) return;
  radios[next]?.focus();
  emit('move', next);
}
</script>

<!-- eslint-disable vuejs-accessibility/interactive-supports-focus -- APG composite widget: one swatch holds the tab stop, the group only handles the arrow keys -->
<template>
  <div role="radiogroup" v-bind="restAttrs()" :class="rootClass" :style="rootStyle" @keydown="onKeyDown">
    <slot />
  </div>
</template>
