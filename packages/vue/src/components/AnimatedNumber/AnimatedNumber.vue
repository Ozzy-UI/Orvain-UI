<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { motionEaseFn, motionMs, prefersReducedMotion } from '@orvain/utils';
import styles from '@orvain/styles/components/AnimatedNumber/AnimatedNumber.module.css';

/**
 * AnimatedNumber — a figure that counts from its last value to the new one,
 * easing out. Digits are tabular, so text beside it does not move, and
 * assistive tech hears only the final value.
 */
export interface AnimatedNumberProps {
  value: number;
  /** Turns the number into text (`formatCost`, `n => n.toFixed(1) + 's'`). Default whole numbers, grouped by locale (9,412). */
  format?: (value: number) => string;
  /** How long a change counts, in ms. Default: the `slowest` motion step. With reduced motion it jumps. */
  duration?: number;
}

const props = withDefaults(defineProps<AnimatedNumberProps>(), {
  format: (n: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n),
  duration: undefined,
});
const shown = ref(props.value);
const root = ref<HTMLElement | null>(null);
let raf = 0;
watch(
  () => props.value,
  (value) => {
    cancelAnimationFrame(raf);
    const span = props.duration ?? motionMs(root.value, 'slowest');
    if (prefersReducedMotion() || span <= 0) {
      shown.value = value;
      return;
    }
    const from = shown.value;
    const ease = motionEaseFn(root.value);
    const start = performance.now();
    raf = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, (now - start) / span);
      shown.value = from + (value - from) * ease(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    });
  },
);
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<template>
  <span ref="root" :class="styles.root">
    <span aria-hidden="true">{{ format(shown) }}</span>
    <span :class="styles.srOnly">{{ format(value) }}</span>
  </span>
</template>
