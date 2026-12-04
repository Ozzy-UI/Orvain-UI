<script setup lang="ts">
import TooltipTrigger from '../components/Tooltip/TooltipTrigger.vue';
import KbdKey from '../components/KbdKey/KbdKey.vue';

/** Segmented Control item tooltip: wraps the item in a small dark tooltip when it has a `tip`, else renders it bare. */
defineProps<{ tip?: { label: string; keys?: string[] } | undefined; wrapperClass?: string | undefined; keyClass?: string | undefined }>();
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <TooltipTrigger v-if="tip" :open-delay="350" side="top" align="center" size="xs" :wrapper-class="wrapperClass">
    <slot />
    <template #content>{{ tip.label }}<KbdKey v-for="k in tip.keys ?? []" :key="k" size="2xs" surface="ink" :label="k" :class="keyClass" /></template>
  </TooltipTrigger>
  <slot v-else />
</template>
