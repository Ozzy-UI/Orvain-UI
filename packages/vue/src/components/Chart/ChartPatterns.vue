<script setup lang="ts">
import type { ChartPattern } from '@orvain/utils';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

defineProps<{ patterns: readonly ChartPattern[] }>();

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fillOf = (p: ChartPattern) => (styles as Record<string, string>)[`f${cap(p.tone)}`];
const strokeOf = (p: ChartPattern) => (styles as Record<string, string>)[`s${cap(p.tone)}`];
</script>

<template>
  <template v-for="p in patterns" :key="p.id">
    <pattern v-if="p.kind === 'tick'" :id="p.id" patternUnits="userSpaceOnUse" :width="p.w + p.gap" :height="8">
      <rect v-if="p.ground" :class="fillOf(p)" :width="p.w + p.gap" :height="8" :fill-opacity="p.ground" />
      <rect :class="fillOf(p)" :x="p.gap / 2" :y="-1" :width="p.w" :height="10" :fill-opacity="p.op" />
    </pattern>
    <pattern v-else-if="p.kind === 'dot'" :id="p.id" patternUnits="userSpaceOnUse" :width="p.gap" :height="p.gap">
      <rect v-if="p.ground" :class="fillOf(p)" :width="p.gap" :height="p.gap" :fill-opacity="p.ground" />
      <circle :class="fillOf(p)" :cx="p.gap / 2" :cy="p.gap / 2" :r="p.w" :fill-opacity="p.op" />
    </pattern>
    <pattern v-else :id="p.id" patternUnits="userSpaceOnUse" :width="p.gap" :height="p.gap" :patternTransform="`rotate(${p.angle ?? 45})`">
      <rect :class="fillOf(p)" :width="p.gap" :height="p.gap" :fill-opacity="p.ground ?? 0" />
      <line :class="strokeOf(p)" :x1="p.gap / 2" :y1="0" :x2="p.gap / 2" :y2="p.gap" :stroke-width="p.w" :stroke-opacity="p.op" />
    </pattern>
  </template>
</template>
