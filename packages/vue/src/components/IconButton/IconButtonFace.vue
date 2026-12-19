<script setup lang="ts">
/**
 * Internal: IconButton's look on a hidden span, for an action drawn inside a
 * control that can't hold a button (an option). The control handles the click
 * (match `[data-own]` or a data attribute of the caller's); the keyboard
 * reaches the same action another way. Not exported.
 */
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/IconButton/IconButton.module.css';

const props = withDefaults(
  defineProps<{
    icon: IconSource;
    /** 20 or 24. */
    size: 20 | 24;
    /** Default `plain`. */
    look?: 'plain' | 'solid';
    /** Default `rounded`. */
    shape?: 'rounded' | 'round';
  }>(),
  { look: 'plain', shape: 'rounded' },
);

const SIZE_GLYPH = { 20: 12, 24: 14 } as const;
</script>

<template>
  <span :data-size="props.size" aria-hidden="true" :class="clsx(styles.root, props.look === 'solid' && styles.lookSolid, props.shape === 'round' && styles.shapeRound)">
    <span :class="styles.glyph"><IconBase :icon="props.icon" :size="SIZE_GLYPH[props.size]" /></span>
  </span>
</template>
