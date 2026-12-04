<script setup lang="ts">
import TooltipTrigger from '../../../Tooltip/TooltipTrigger.vue';

/** A delayed tooltip above a control (450 ms on hover, at once on keyboard focus). Internal to the compact rows blocks. */
const props = defineProps<{ label: string }>();
defineSlots<{ default(): unknown }>();
</script>

<template>
  <TooltipTrigger :content="props.label" side="top" align="center" :open-delay="450"><slot /></TooltipTrigger>
</template>
