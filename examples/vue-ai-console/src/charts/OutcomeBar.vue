<script setup lang="ts">
import { ref } from 'vue';
import { fmt, outcomes, pct, TOTAL } from '../data';
import { reducedMotion, useInView } from '../ui';

// Outcome split: one bar, three segments.
const el = ref<HTMLDivElement | null>(null);
const seen = useInView(el);
const label = outcomes.map((o) => `${o.label} ${pct(o.value, TOTAL)}`).join(', ');
</script>

<template>
  <div ref="el" class="outcomes">
    <div class="stack" role="img" :aria-label="label">
      <span v-for="o in outcomes" :key="o.key" :class="`seg seg-${o.key}`" :style="{ flexGrow: seen || reducedMotion() ? o.value : 0.0001 }" />
    </div>
    <ul class="legend">
      <li v-for="o in outcomes" :key="o.key">
        <i :class="`swatch seg-${o.key}`" />
        <span class="legend-label">{{ o.label }}</span>
        <span class="legend-value">{{ pct(o.value, TOTAL) }}</span>
        <span class="legend-count">{{ fmt(o.value) }}</span>
      </li>
    </ul>
  </div>
</template>
