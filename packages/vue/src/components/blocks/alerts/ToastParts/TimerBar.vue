<script setup lang="ts">
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import styles from '@orvain/styles/components/blocks/alerts/ToastBlocks/ToastBlocks.module.css';

/** The countdown line of a toast or alert: a thin Progress Bar emptied by the block's clock (or by a CSS duration). */
withDefaults(
  defineProps<{
    /** The line's own class (default: the toast blocks' bottom countdown line). */
    className?: string | undefined;
    /** The custom property the block's clock drives (`--p` on a toast, `--f` on an alert). */
    valueVar?: string;
    /** Line height; the toast blocks draw 2, the alert's bar 3. */
    size?: '2' | '3';
    /** `span` where the line sits inside inline content. */
    as?: 'div' | 'span';
    /** A timer the browser runs by itself (the base Toast): the bar empties over this many ms. */
    duration?: number | undefined;
  }>(),
  { className: styles.tb, valueVar: '--p', size: '2', as: 'div', duration: undefined },
);
</script>

<template>
  <component :is="as" :class="className" aria-hidden="true">
    <ProgressBar v-if="duration != null" :as="as" :size="size" :value="0" :duration="duration" aria-hidden="true" />
    <ProgressBar v-else :as="as" :size="size" :value="100" :value-var="valueVar" aria-hidden="true" />
  </component>
</template>
