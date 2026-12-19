<script setup lang="ts">
import { LiveRegion } from '../../../LiveRegion';
import { tourParts } from './styles';

/** The block's frame, shared by the three families: the root (container, tokens), a live region and the mock's width. */
defineProps<{
  /** The announcement ("Step 2 of 4"). */
  live: string;
}>();
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="tourParts.root">
    <LiveRegion role="status" :message="live" />
    <div :class="tourParts.mock"><slot /></div>
  </div>
</template>
