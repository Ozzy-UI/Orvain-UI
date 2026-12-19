<script lang="ts">
export default { inheritAttrs: false };
</script>

<script setup lang="ts">
import { ref } from 'vue';
import Spotlight from '../../../Spotlight/Spotlight.vue';
import type { SpotlightHole, SpotlightRect } from '../../../Spotlight';
import TourCard from '../../../TourCard/TourCard.vue';
import type { TourCardPlace } from '../../../TourCard';

/**
 * The tour over the app, one copy for the three families: the Spotlight (hole, veils) and the TourCard (a
 * non-modal dialog placed by the engine, with a tail). Attributes (aria-*, listeners) land on the card. Exposes
 * the card (`el`), its inner panel (`inner`, it clips the content to the card's corners) and the Spotlight layer
 * (`layer`) for the engine.
 */
withDefaults(
  defineProps<{
    open: boolean;
    /** The card is on its way out between steps. */
    leaving?: boolean | undefined;
    /** Moves without transitions (first placement, resize). */
    instant?: boolean | undefined;
    /** The card glides to the next target. */
    glide?: boolean | undefined;
    hole: SpotlightHole | null;
    veils?: readonly SpotlightRect[] | undefined;
    place?: TourCardPlace | null | undefined;
    width?: number | undefined;
    origin?: string | undefined;
    side?: string | undefined;
    tail?: { x: number; y: number } | null | false | undefined;
  }>(),
  { leaving: undefined, instant: undefined, glide: undefined, veils: undefined, place: undefined, width: undefined, origin: undefined, side: undefined, tail: undefined },
);
defineSlots<{ default?(): unknown }>();
const card = ref<{ el: HTMLElement | null; inner: HTMLElement | null } | null>(null);
const layer = ref<{ el: HTMLElement | null } | null>(null);
defineExpose({
  get el() {
    return card.value?.el ?? null;
  },
  get inner() {
    return card.value?.inner ?? null;
  },
  get layer() {
    return layer.value?.el ?? null;
  },
});
</script>

<template>
  <Spotlight ref="layer" :open="open" :instant="instant" :hole="hole" :veils="veils">
    <TourCard ref="card" v-bind="$attrs" :open="open" :glide="glide" :leaving="leaving" :place="place" :width="width" :origin="origin" :side="side" :tail="tail">
      <slot />
    </TourCard>
  </Spotlight>
</template>
