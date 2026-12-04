<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ChartTip } from '@orvain/utils';
import ChartTooltip from '../ChartTooltip/ChartTooltip.vue';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const props = defineProps<{ tip: ChartTip | undefined; pos: { left: number; top: number } | null }>();

// The value card that follows the pointer or the focused mark: a compact ChartTooltip.
// A hidden card drops its position and goes back to the plot's corner, so it never widens the scroll area.
const card = ref<InstanceType<typeof ChartTooltip> | null>(null);
const el = computed(() => (card.value?.$el as HTMLDivElement | undefined) ?? null);
defineExpose({ el });

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const swatch = (s: string) => (s.startsWith('p:') ? undefined : (styles as Record<string, string>)[`f${cap(s)}`]);
const rows = computed(() => props.tip?.rows ?? []);
const items = computed(() => rows.value.map((r) => ({ label: r.label, value: r.value, active: r.active, marker: !!r.swatch })));
</script>

<template>
  <ChartTooltip
    ref="card"
    variant="compact"
    :class="[styles.tip, tip && pos && styles.tipShow]"
    :style="tip && pos ? { left: `${pos.left}px`, top: `${pos.top}px` } : undefined"
    aria-hidden="true"
    :title="tip?.title"
    :items="items"
  >
    <template #marker="{ index }">
      <svg :class="styles.swatch" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><circle :class="swatch(rows[index]!.swatch!)" cx="4" cy="4" r="4" /></svg>
    </template>
  </ChartTooltip>
</template>
