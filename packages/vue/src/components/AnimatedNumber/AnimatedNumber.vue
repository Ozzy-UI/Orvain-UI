<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { easeOutCubic, prefersReducedMotion } from '@orvain/utils';
import styles from '@orvain/styles/components/AnimatedNumber/AnimatedNumber.module.css';

/**
 * AnimatedNumber — a figure that counts from its last value to the new one,
 * easing out. Digits are tabular, so text beside it does not move, and
 * assistive tech hears only the final value.
 */
export interface AnimatedNumberProps {
  value: number;
  /** Turns the number into text (`formatCost`, `n => n.toFixed(1) + 's'`). Default whole numbers. */
  format?: (value: number) => string;
  /** How long a change counts, in ms. Default 900. With reduced motion it jumps. */
  duration?: number;
}

const props = withDefaults(defineProps<AnimatedNumberProps>(), {
  format: (n: number) => String(Math.round(n)),
  duration: 900,
});
const shown = ref(props.value);
let raf = 0;
watch(
  () => props.value,
  (value) => {
    cancelAnimationFrame(raf);
    if (prefersReducedMotion() || props.duration <= 0) {
      shown.value = value;
      return;
    }
    const from = shown.value;
    const start = performance.now();
    raf = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - start) / props.duration);
      shown.value = from + (value - from) * easeOutCubic(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    });
  },
);
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<template>
  <span :class="styles.root">
    <span aria-hidden="true">{{ format(shown) }}</span>
    <span :class="styles.srOnly">{{ format(value) }}</span>
  </span>
</template>
