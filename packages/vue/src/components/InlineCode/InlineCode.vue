<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/InlineCode/InlineCode.module.css';

/** Chip size: `sm` 12px, `md` 14px. Unset, the chip follows the sentence at 0.875em. */
export type InlineCodeSize =
  | 'sm'
  | 'md';

/** Chip tone: `neutral` (default), `success` or `error` (clear surface with on-tint ink). */
export type InlineCodeTone = 'neutral' | 'success' | 'error';

export interface InlineCodeProps {
  /** Chip size, see {@link InlineCodeSize}. Unset (default): follows the sentence at 0.875em. */
  size?: InlineCodeSize;
  /** Chip tone, see {@link InlineCodeTone}. Default `neutral`. */
  tone?: InlineCodeTone;
}

const props = withDefaults(defineProps<InlineCodeProps>(), { size: undefined, tone: 'neutral' });

defineSlots<{
  /** The code text; mirrors React `children`. */
  default?(): unknown;
}>();

const TONE_CLASS: Record<InlineCodeTone, string | undefined> = {
  neutral: undefined,
  success: styles.toneSuccess,
  error: styles.toneError,
};

const SIZE_CLASS: Record<InlineCodeSize, string | undefined> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * InlineCode — a small code chip inside a sentence (a command, a branch, a
 * file name): monospace on a grey wash. Renders `<code>`. Colours, size,
 * weight, padding and corners can be set through the `--inline-code-*`
 * variables on `class`.
 */
const classes = computed(() => clsx(styles.root, props.size && SIZE_CLASS[props.size], TONE_CLASS[props.tone]));
</script>

<template>
  <code :class="classes"><slot /></code>
</template>
