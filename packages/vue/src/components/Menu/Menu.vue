<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Menu/Menu.module.css';

/**
 * Menu — the card surface menu rows sit in: radius 16, padding 6, an inset
 * hairline ring and a quiet lift. It draws the look only; the popup that owns
 * it places it (`class`, `style`, `id`, listeners land on the card; the element
 * is exposed as `el`). Rows are `DropdownMenuItem`s; `MenuSeparator` rules groups apart.
 */
export interface MenuProps {
  /** The card's role: `menu` (default), or `listbox`, `dialog`, `none`… for other popups. */
  role?: string;
  /** A fixed width: a number is px, a string any CSS length. Unset hugs the rows. */
  width?: number | string;
  /** No padding: the card's sections carry their own (one list of rows per section). */
  flush?: boolean;
}

const props = withDefaults(defineProps<MenuProps>(), { role: 'menu', width: undefined, flush: false });
defineSlots<{ default?(): unknown }>();
const el = ref<HTMLDivElement | null>(null);
defineExpose({ el });
const rootClass = computed(() => clsx(styles.root, props.width != null && styles.sized, props.flush && styles.flush));
const widthStyle = computed(() =>
  props.width != null ? { '--menu-width': typeof props.width === 'number' ? `${props.width}px` : props.width } : undefined,
);
</script>

<template>
  <div ref="el" :role="role" :class="rootClass" :style="widthStyle"><slot /></div>
</template>
