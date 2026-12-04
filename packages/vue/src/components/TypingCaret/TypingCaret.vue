<script setup lang="ts">
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TypingCaret/TypingCaret.module.css';

/**
 * TypingCaret: the blinking bar after text that is still being written. It takes the ink
 * and the size of the text it follows, and is hidden from screen readers.
 */
export interface TypingCaretProps {
  /** The bar stays lit and does not blink (a paused stream). Default false. */
  still?: boolean | undefined;
}

const props = withDefaults(defineProps<TypingCaretProps>(), { still: false });
</script>

<template>
  <span aria-hidden="true" :class="clsx(styles.root, props.still && styles.still)" />
</template>
