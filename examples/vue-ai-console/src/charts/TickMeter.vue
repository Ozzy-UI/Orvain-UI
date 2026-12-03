<script setup lang="ts">
import { computed, ref } from 'vue';
import { reducedMotion, useInView } from '../ui';

// A long row of ticks, the first n% filled.
const props = withDefaults(defineProps<{ value: number; label: string; count?: number }>(), { count: 56 });
const el = ref<HTMLElement | null>(null);
const seen = useInView(el);
const on = computed(() => (seen.value || reducedMotion() ? Math.round((props.value / 100) * props.count) : 0));
</script>

<template>
  <div ref="el" class="tickmeter" role="img" :aria-label="label">
    <span v-for="i in count" :key="i" :class="i - 1 < on ? 'on' : ''" :style="{ '--d': `${(i - 1) * 10}ms` }" />
  </div>
</template>
