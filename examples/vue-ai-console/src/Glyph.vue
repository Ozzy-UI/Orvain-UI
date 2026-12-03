<script setup lang="ts">
import type { IconDefinition } from '@orvain/icons';
// Draws an Orvain icon definition inline, at the size of the surrounding text.
withDefaults(defineProps<{ icon: IconDefinition; size?: number }>(), { size: 20 });
</script>

<template>
  <svg
    class="glyph"
    :width="size"
    :height="size"
    :viewBox="icon.viewBox"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    aria-hidden="true"
    v-html="icon.body"
  />
</template>
