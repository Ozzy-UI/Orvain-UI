<script setup lang="ts">
import { computed } from 'vue';
import { TourLayer as Layer } from '../TourParts';
import type { TourController } from './useTourSpotlight';

/** The tour over the stage: the shared TourLayer fed by this family's engine. The card's content comes in as the default slot. */
const props = withDefaults(defineProps<{ ctl: TourController; glide?: boolean; titleId: string; bodyId: string }>(), { glide: false });
defineSlots<{ default?(): unknown }>();
const place = computed(() => props.ctl.layout?.place ?? null);
const hole = computed(() => {
  const h = props.ctl.layout?.hole;
  return h ? { x: h.x, y: h.y, w: h.w, h: h.h, radius: h.r } : null;
});
type Exposed = { el: HTMLElement | null; inner: HTMLElement | null; layer: HTMLElement | null } | null;
const bind = (c: unknown) => {
  const l = c as Exposed;
  props.ctl.bind.layer(l?.layer ?? null);
  props.ctl.bind.card(l?.el ?? null);
  props.ctl.bind.inner(l?.inner ?? null);
};
const origin = computed(() => (place.value ? `${place.value.origin.x}px ${place.value.origin.y}px` : undefined));
</script>

<template>
  <Layer
    :ref="bind"
    :open="ctl.on"
    :glide="glide"
    :leaving="ctl.out"
    :hole="hole"
    :veils="ctl.layout?.veils"
    :place="place"
    :origin="origin"
    :side="place?.side"
    :tail="place?.tail ?? null"
    :aria-labelledby="titleId"
    :aria-describedby="bodyId"
    @keydown="ctl.onCardKeyDown"
    @pointerdown="ctl.pointerDown"
  >
    <slot />
  </Layer>
</template>
