<script lang="ts">
/** What the card hangs from, in the plot's own coordinates (scroll included): the pointer (a point) or the focused mark (its box). */
export interface ChartTipAnchor {
  x: number;
  y: number;
  w: number;
  h: number;
  /** A mark's box (above it, 10px off) rather than the pointer (above it, 14px off). */
  mark: boolean;
}
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { chartConstants, requestFloatingUpdate, type ChartTip, type ChartTone, type FloatingAnchor } from '@orvain/utils';
import ChartTooltip from '../ChartTooltip/ChartTooltip.vue';
import LegendMarker from '../LegendMarker/LegendMarker.vue';
import { TONE_PAINT } from './tonePaint';
import { floatingClass, useFloating } from '../../internal/useFloating';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const props = defineProps<{
  tip: ChartTip | undefined;
  /** Where the card hangs; `null` hides it. */
  at: ChartTipAnchor | null;
  /** The plot the anchor's coordinates belong to. */
  plot: HTMLElement | null;
}>();

const { pointerGap: POINTER_GAP, markGap: MARK_GAP } = chartConstants.CHART_SIZE;

// The value card that follows the pointer or the focused mark: the ChartTooltip floated with
// `useFloating` from a virtual anchor, so it flips and shifts at the viewport's edges and is never placed by hand.
const card = ref<InstanceType<typeof ChartTooltip> | null>(null);
const el = computed(() => (card.value?.$el as HTMLDivElement | undefined) ?? null);
defineExpose({ el });

const open = computed(() => !!props.tip && !!props.at);

// A virtual anchor read on demand: the plot's box plus the stored spot, so a scroll keeps it in place.
function anchor(): FloatingAnchor | null {
  const plot = props.plot;
  if (!plot || !props.at) return null;
  return {
    contextElement: plot,
    getBoundingClientRect: () => {
      const a = props.at;
      const r = plot.getBoundingClientRect();
      return { left: r.left + (a?.x ?? 0) - plot.scrollLeft, top: r.top + (a?.y ?? 0), width: a?.w ?? 0, height: a?.h ?? 0 } as DOMRect;
    },
  };
}
useFloating({
  open: () => open.value,
  anchor,
  floating: () => card.value,
  options: () => ({ side: 'top', align: 'center', offset: props.at?.mark ? MARK_GAP : POINTER_GAP, flip: true, shift: true }),
});
// the spot moved while the card stayed open: place it again
watch(
  () => [open.value, props.at?.x, props.at?.y, props.at?.w, props.at?.h],
  () => {
    if (open.value) requestFloatingUpdate();
  },
  { flush: 'post' },
);

// the shared legend key, painted with the series tone (a pattern swatch takes the neutral grey)
const swatch = (s: string | undefined) => (s && !s.startsWith('p:') && s !== 'none' ? TONE_PAINT[s as Exclude<ChartTone, 'none'>] : 'grey');
const rows = computed(() => props.tip?.rows ?? []);
const items = computed(() => rows.value.map((r) => ({ label: r.label, value: r.value, active: r.active, total: r.total, marker: !!r.swatch })));
</script>

<template>
  <ChartTooltip
    ref="card"
    :class="[floatingClass, styles.tip, open && styles.tipShow]"
    aria-hidden="true"
    :title="tip?.title"
    :badge="tip?.badge ? { label: tip.badge.label, intent: tip.badge.tone ?? 'brand' } : undefined"
    :items="items"
  >
    <template #marker="{ index }">
      <LegendMarker type="flat-dot" :color="swatch(rows[index]?.swatch)" />
    </template>
  </ChartTooltip>
</template>
