<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import { ProgressTrack } from '@orvain/vue';
import { reducedMotion, useInView } from './ui';

// ProgressTrack that fills to its value once it scrolls into view.
defineOptions({ inheritAttrs: false });
defineProps<{ value: number }>();
const attrs = useAttrs();
const rest = computed(() => {
  const { class: _class, ...others } = attrs;
  return others;
});
const el = ref<HTMLElement | null>(null);
const seen = useInView(el);
</script>

<template>
  <div ref="el" :class="attrs.class">
    <ProgressTrack variant="segments" :value="seen || reducedMotion() ? value : 0" v-bind="rest" />
  </div>
</template>
