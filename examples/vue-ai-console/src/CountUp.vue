<script setup lang="ts">
import { ref, watch } from 'vue';
import { reducedMotion, useInView } from './ui';

// A number that counts up to its value once it is on screen (800ms).
const props = withDefaults(defineProps<{ value: number; format: (n: number) => string; duration?: number }>(), { duration: 800 });
const el = ref<HTMLElement | null>(null);
const seen = useInView(el);
const shown = ref(reducedMotion() ? props.value : 0);
watch(seen, (s) => {
  if (!s) return;
  if (reducedMotion()) {
    shown.value = props.value;
    return;
  }
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / props.duration);
    shown.value = props.value * (1 - Math.pow(1 - t, 3));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
</script>

<template>
  <span ref="el" :aria-label="format(value)"><span aria-hidden="true">{{ format(shown) }}</span></span>
</template>
