<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue';
import { clsx } from 'clsx';
import { provideShell, styles } from './shell';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** The block root: positions the popover cards, holds the two live regions and shares them with the parts. */
const props = defineProps<{ class?: string | undefined }>();
defineSlots<{ default(): unknown }>();
const el = ref<HTMLElement | null>(null);
const root = shallowRef<HTMLElement | null>(null);
const live = ref('');
const alert = ref('');
const say = (m: string) => {
  live.value = '';
  setTimeout(() => (live.value = m), 30);
};
const alarm = (m: string) => {
  alert.value = '';
  setTimeout(() => (alert.value = m), 30);
};
onMounted(() => {
  root.value = el.value;
});
provideShell({ root, say, alarm });
</script>

<template>
  <div ref="el" :class="clsx(styles.root, props.class)">
    <slot />
    <VisuallyHidden as="span" live>{{ live }}</VisuallyHidden>
    <VisuallyHidden as="span" live="assertive">{{ alert }}</VisuallyHidden>
  </div>
</template>
