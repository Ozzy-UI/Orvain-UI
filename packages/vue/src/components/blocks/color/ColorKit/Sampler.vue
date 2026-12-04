<script setup lang="ts">
import AlphaTrack from './AlphaTrack.vue';
import Dropper from './Dropper.vue';
import HueTrack from './HueTrack.vue';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The eyedropper beside the hue and opacity tracks. */
withDefaults(defineProps<{ model: ColorModel; alpha?: boolean }>(), { alpha: true });
</script>

<template>
  <div :class="styles.row">
    <Dropper :model="model" />
    <div :class="[styles.col, styles.grow]">
      <HueTrack :model="model" />
      <AlphaTrack v-if="alpha" :model="model" />
    </div>
  </div>
</template>
