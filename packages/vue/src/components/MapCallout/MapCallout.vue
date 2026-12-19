<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue';
import { clsx } from 'clsx';
import { mapCalloutPlacement, type MapRect, type ScreenPoint } from '@orvain/utils';
import { cssLength } from '../../internal/cssLength';
import { useGeoMap } from '../GeoMap/context';
import styles from '@orvain/styles/components/MapCallout/MapCallout.module.css';

export interface MapCalloutProps {
  /** The point it belongs to: lon/lat on a world map, plan units on an area or plan. */
  at: [number, number];
  /** `beside` (default): above, below, right or left, wherever it covers least.
   *  `above`: centred above on a hairline stem, flipping below when there is no room. */
  placement?: 'beside' | 'above' | undefined;
  /** `beside`: screen points it should keep clear of (a route). */
  avoid?: ScreenPoint[] | undefined;
  /** `beside`: screen rectangles it must not cover (the header numerals). MapControls are always kept clear. */
  block?: MapRect[] | undefined;
  /** Px between the point and the card. Default 16 beside, 20 above. */
  gap?: number | undefined;
  /** Its width: px as a number, or a CSS length such as a layout token (`var(--orvain-map-layout-courier-callout-width)`). Default `--orvain-map-layout-callout-width` (224). */
  width?: number | string | undefined;
  /** What it is, for assistive tech ("City details"). */
  label: string;
}

/**
 * MapCallout — the small card a selected marker or zone opens on a GeoMap,
 * placed beside its point or above it on a stem, clear of the controls. A solid card
 * on the map or on the ink globe; it rises 4px into place.
 */
const props = withDefaults(defineProps<MapCalloutProps>(), { placement: 'beside' });
defineSlots<{ default?(): unknown }>();
const map = useGeoMap();
const ctx = computed(() => map?.value ?? null);
const el = ref<HTMLDivElement | null>(null);
const size = ref<[number, number]>([typeof props.width === 'number' ? props.width : 0, 120]);
const measure = () => {
  const e = el.value;
  if (!e) return;
  if (e.offsetWidth !== size.value[0] || e.offsetHeight !== size.value[1]) size.value = [e.offsetWidth, e.offsetHeight];
};
let ro: ResizeObserver | null = null;
onMounted(() => {
  measure();
  if (typeof ResizeObserver === 'function' && el.value) {
    ro = new ResizeObserver(measure);
    ro.observe(el.value);
  }
});
onUpdated(measure);
onBeforeUnmount(() => ro?.disconnect());

const p = computed(() => ctx.value?.camera.project(props.at) ?? null);
const off = computed(() => {
  const m = ctx.value;
  const q = p.value;
  return !m || !q || q[0] < -20 || q[0] > m.width + 20 || q[1] < -20 || q[1] > m.height + 20;
});
const pos = computed<{ left: number; top: number; flipped?: boolean; stem?: number; gap?: number }>(() => {
  const m = ctx.value;
  const q = p.value;
  if (!m || !q || off.value) return { left: 0, top: 0 };
  const [w, h] = size.value;
  const { width: W, height: H, root } = m;
  if (props.placement === 'beside') {
    const blocks: MapRect[] = [...(props.block ?? [])];
    const c = root?.querySelector('[data-map-controls]');
    if (c && root) {
      const r = c.getBoundingClientRect();
      const b = root.getBoundingClientRect();
      blocks.push([r.left - b.left - 8, r.top - b.top - 8, r.right - b.left + 8, r.bottom - b.top + 8]);
    }
    const b = mapCalloutPlacement(q, w, h, W, H, { gap: props.gap ?? 16, avoid: props.avoid, block: blocks });
    return { left: b.x, top: b.y };
  }
  const g = props.gap ?? 20;
  const flipped = q[1] - h - g - 4 < 8;
  const x = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, q[0]));
  return { left: x, top: flipped ? q[1] + g : q[1] - g, flipped, stem: q[0] - x, gap: g };
});
</script>

<template>
  <div
    v-if="ctx"
    ref="el"
    role="dialog"
    :aria-label="label"
    data-map-ui=""
    :class="clsx(styles.root)"
    :data-placement="placement"
    :data-surface="ctx.surface"
    :data-flipped="pos.flipped ? '' : undefined"
    :data-hidden="off ? '' : undefined"
    :style="{ left: `${pos.left}px`, top: `${pos.top}px`, '--map-callout-w': width != null ? cssLength(width) : undefined, '--map-stem-n': Number((pos.stem ?? 0).toFixed(1)), '--map-callout-gap': pos.gap }"
    @pointerdown.stop
  >
    <slot />
  </div>
</template>
