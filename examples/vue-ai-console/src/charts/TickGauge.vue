<script setup lang="ts">
import { computed, ref } from 'vue';
import { reducedMotion, useInView } from '../ui';

// Ring gauge made of radial ticks, open at the bottom.
const TICKS = 64;
const SWEEP = 270;
const props = defineProps<{ value: number; label: string }>();
const el = ref<HTMLElement | null>(null);
const seen = useInView(el);
const on = computed(() => (seen.value || reducedMotion() ? Math.round((props.value / 100) * TICKS) : 0));
const ticks = Array.from({ length: TICKS }, (_, i) => {
  const a = ((135 + (i / (TICKS - 1)) * SWEEP) * Math.PI) / 180;
  return { x1: 100 + 78 * Math.cos(a), y1: 100 + 78 * Math.sin(a), x2: 100 + 94 * Math.cos(a), y2: 100 + 94 * Math.sin(a) };
});
</script>

<template>
  <div ref="el" class="gauge">
    <svg viewBox="0 0 200 200" role="img" :aria-label="label">
      <line
        v-for="(t, i) in ticks"
        :key="i"
        :class="i < on ? 'tick on' : 'tick'"
        :style="{ '--d': `${i * 10}ms` }"
        :x1="t.x1"
        :y1="t.y1"
        :x2="t.x2"
        :y2="t.y2"
      />
    </svg>
    <div class="gauge-center"><slot /></div>
  </div>
</template>
