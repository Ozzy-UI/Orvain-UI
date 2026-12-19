<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { clsx } from 'clsx';
import type { NavbarPreviewKey } from '@orvain/utils';
import { NAV_MS } from './hooks';
import Mini from './Mini.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The stage: the miniature of the row being pointed at fades in over the last one. */
const props = defineProps<{ kind: NavbarPreviewKey }>();
const layers = ref<{ id: number; kind: NavbarPreviewKey; phase: 'in' | 'out' | '' }[]>([{ id: 0, kind: props.kind, phase: '' }]);
let seq = 0;
const timers: ReturnType<typeof setTimeout>[] = [];
watch(
  () => props.kind,
  (kind) => {
    const id = ++seq;
    layers.value = [...layers.value.map((x) => ({ ...x, phase: 'out' as const })), { id, kind, phase: 'in' }];
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        layers.value = layers.value.map((x) => (x.id === id ? { ...x, phase: '' } : x));
      }),
    );
    timers.push(
      setTimeout(() => {
        layers.value = layers.value.filter((x) => x.id === id);
      }, NAV_MS.preview),
    );
  },
);
onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
  <div :class="styles.pvSt" aria-hidden="true">
    <div v-for="l in layers" :key="l.id" :class="clsx(styles.pv, l.phase === 'in' && styles.in, l.phase === 'out' && styles.out)">
      <Mini :kind="l.kind" />
    </div>
  </div>
</template>
