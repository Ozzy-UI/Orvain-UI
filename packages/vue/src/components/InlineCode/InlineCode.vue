<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/InlineCode/InlineCode.module.css';

/** Chip size: `xs` 12px (1px 6px padding), `sm` 12px, `md` 14px. Unset, the chip follows the sentence at 0.875em. */
export type InlineCodeSize = 'xs' | 'sm' | 'md';

export interface InlineCodeProps {
  /** Chip size, see {@link InlineCodeSize}. Unset (default): follows the sentence at 0.875em. */
  size?: InlineCodeSize;
}

const props = withDefaults(defineProps<InlineCodeProps>(), { size: undefined });

defineSlots<{
  /** The code text; mirrors React `children`. */
  default?(): unknown;
}>();

const SIZE_CLASS: Record<InlineCodeSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * InlineCode — a small code chip inside a sentence (a command, a branch, a
 * file name): monospace on a grey wash. Renders `<code>`. Colours, size,
 * weight, padding and corners can be set through the `--inline-code-*`
 * variables on `class`.
 */
const classes = computed(() => clsx(styles.root, props.size && SIZE_CLASS[props.size]));
</script>

<template>
  <code :class="classes"><slot /></code>
</template>
