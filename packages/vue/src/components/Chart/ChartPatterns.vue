<script setup lang="ts">
import { chartConstants, type ChartPattern } from '@orvain/utils';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

defineProps<{ patterns: readonly ChartPattern[] }>();

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fillOf = (p: ChartPattern) => (styles as Record<string, string>)[`f${cap(p.tone)}`];
const strokeOf = (p: ChartPattern) => (styles as Record<string, string>)[`s${cap(p.tone)}`];
const paintOf = (p: ChartPattern) => (p.tone === 'none' ? undefined : chartConstants.TONE_VAR[p.tone]);
</script>

<template>
  <template v-for="p in patterns" :key="p.id">
    <pattern v-if="p.kind === 'tick'" :id="p.id" patternUnits="userSpaceOnUse" :width="p.w + p.gap" :height="8">
      <rect v-if="p.ground" :class="fillOf(p)" :width="p.w + p.gap" :height="8" :fill-opacity="p.ground" />
      <rect :class="fillOf(p)" :x="p.gap / 2" :y="-1" :width="p.w" :height="10" :fill-opacity="p.op" />
    </pattern>
    <linearGradient v-else-if="p.kind === 'fade'" :id="p.id" gradientUnits="userSpaceOnUse" :x1="p.x1" :y1="p.y1" :x2="p.x2" :y2="p.y2">
      <stop offset="0" :style="{ stopColor: paintOf(p) }" :stop-opacity="p.from ?? 0" />
      <stop offset="1" :style="{ stopColor: paintOf(p) }" :stop-opacity="p.op ?? 1" />
    </linearGradient>
    <pattern v-else-if="p.kind === 'dot'" :id="p.id" patternUnits="userSpaceOnUse" :width="p.gap" :height="p.gap">
      <rect v-if="p.ground" :class="fillOf(p)" :width="p.gap" :height="p.gap" :fill-opacity="p.ground" />
      <circle :class="fillOf(p)" :cx="p.gap / 2" :cy="p.gap / 2" :r="p.w" :fill-opacity="p.op" />
    </pattern>
    <pattern v-else :id="p.id" patternUnits="userSpaceOnUse" :width="p.gap" :height="p.gap" :patternTransform="`rotate(${p.angle ?? chartConstants.PATTERN.hatch.angle})`">
      <rect :class="fillOf(p)" :width="p.gap" :height="p.gap" :fill-opacity="p.ground ?? 0" />
      <line :class="strokeOf(p)" :x1="p.gap / 2" :y1="0" :x2="p.gap / 2" :y2="p.gap" :stroke-width="p.w" :stroke-opacity="p.op" />
    </pattern>
  </template>
</template>
