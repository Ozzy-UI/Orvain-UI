<script setup lang="ts">
import { computed, ref } from 'vue';
import { reducedMotion, useInView } from '../ui';

// Thin vertical ticks, one per day.
const props = defineProps<{ values: readonly number[]; label: string }>();
const el = ref<HTMLElement | null>(null);
const seen = useInView(el);
const min = computed(() => Math.min(...props.values));
const max = computed(() => Math.max(...props.values));
const shown = computed(() => seen.value || reducedMotion());
</script>

<template>
  <div ref="el" class="barcode" role="img" :aria-label="label">
    <span
      v-for="(v, i) in values"
      :key="i"
      :style="{ height: shown ? `${55 + ((v - min) / (max - min || 1)) * 45}%` : '0%', '--d': `${i * 18}ms` }"
    />
  </div>
</template>
