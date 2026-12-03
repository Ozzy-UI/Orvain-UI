<script setup lang="ts">
import { ref } from 'vue';
import { dateOf, fmt } from '../data';
import { reducedMotion, useInView } from '../ui';

const props = defineProps<{ values: number[]; label: string }>();
const el = ref<HTMLDivElement | null>(null);
const seen = useInView(el);
const max = Math.max(...props.values);
</script>

<template>
  <div ref="el" class="minibars" role="img" :aria-label="label">
    <span
      v-for="(v, i) in values"
      :key="i"
      :class="i === values.length - 1 ? 'bar now' : 'bar'"
      :style="{ height: seen || reducedMotion() ? `${(v / max) * 100}%` : '0%', '--d': `${i * 24}ms` }"
      :title="`${dateOf(values.length, i)}: ${fmt(v)} conversations`"
    />
  </div>
</template>
