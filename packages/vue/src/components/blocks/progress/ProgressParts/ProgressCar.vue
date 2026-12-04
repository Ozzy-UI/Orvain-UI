<script setup lang="ts">
import { progressCar } from '@orvain/utils';

/** The gauges' vehicle (an illustration, not an icon): drawn from path data, never from markup. */
withDefaults(
  defineProps<{
    width?: number;
    height?: number;
    /** Where the vehicle sits when it is nested in another svg. */
    x?: number;
    y?: number;
    strokeWidth?: number;
  }>(),
  { width: 64, height: 44, x: undefined, y: undefined, strokeWidth: 1.6 },
);
</script>

<template>
  <svg :x="x" :y="y" :width="width" :height="height" :viewBox="progressCar.viewBox" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <component :is="el[0]" v-for="(el, i) in progressCar.elements" :key="i" v-bind="el[1]" />
  </svg>
</template>
