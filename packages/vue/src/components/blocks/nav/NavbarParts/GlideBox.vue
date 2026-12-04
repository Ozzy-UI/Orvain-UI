<script setup lang="ts">
import { ref, watch } from 'vue';
import { useGlide } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** A box whose `[data-gi]` items share one highlight that slides to what is pointed at. */
const props = defineProps<{ home?: string | undefined; /** Hides the highlight when this changes (a filter). */ resetKey?: string | undefined }>();
defineSlots<{ default?(): unknown }>();
const host = ref<HTMLElement | null>(null);
const g = ref<HTMLElement | null>(null);
const glide = useGlide(host, g, props.home);
watch(
  () => props.resetKey,
  () => glide.value?.hide(),
);
</script>

<template>
  <div ref="host">
    <span ref="g" :class="styles.gl" aria-hidden="true" />
    <slot />
  </div>
</template>
