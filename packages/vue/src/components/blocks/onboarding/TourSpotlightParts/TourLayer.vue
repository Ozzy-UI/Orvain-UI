<script setup lang="ts">
import { computed } from 'vue';
import { Spotlight } from '../../../Spotlight';
import { TourCard } from '../../../TourCard';
import { styles } from './styles';
import { TONE } from './steps';
import type { TourController } from './useTourSpotlight';

/**
 * The tour over the stage: the Spotlight (blurred panes and a cut-out that takes the target's own shape, a
 * pulse on the target of a hands-on step) and the TourCard, a non-modal dialog with its tail. The card's
 * content comes in as the default slot.
 */
const props = withDefaults(defineProps<{ ctl: TourController; glide?: boolean; hands?: boolean; titleId: string; bodyId: string }>(), { glide: false, hands: false });
defineSlots<{ default?(): unknown }>();
const act = computed(() => {
  const s = props.ctl.steps[props.ctl.index];
  return props.hands && props.ctl.active && !!s?.act && !props.ctl.done.has(s.key);
});
const place = computed(() => props.ctl.layout?.place ?? null);
const hole = computed(() => {
  const h = props.ctl.layout?.hole;
  return h ? { x: h.x, y: h.y, w: h.w, h: h.h, radius: h.r } : null;
});
type Exposed = { el?: HTMLElement | null; inner?: HTMLElement | null } | null;
const bindLayer = (c: unknown) => props.ctl.bind.layer((c as Exposed)?.el ?? null);
const bindCard = (c: unknown) => {
  props.ctl.bind.card((c as Exposed)?.el ?? null);
  props.ctl.bind.inner((c as Exposed)?.inner ?? null);
};
const origin = computed(() => (place.value ? `${place.value.origin.x}px ${place.value.origin.y}px` : undefined));
</script>

<template>
  <Spotlight :ref="bindLayer" :open="ctl.on" :pulse="act" :hole="hole" :veils="ctl.layout?.veils">
    <TourCard
      :ref="bindCard"
      :open="ctl.on"
      :glide="glide"
      :leaving="ctl.out"
      :place="place"
      :origin="origin"
      :side="place?.side"
      :tail="place?.tail ?? null"
      :class="styles.card"
      :aria-labelledby="titleId"
      :aria-describedby="bodyId"
      :data-tone="TONE[ctl.step.hero]"
      @keydown="ctl.onCardKeyDown"
      @pointerdown="ctl.pointerDown"
    >
      <slot />
    </TourCard>
  </Spotlight>
</template>
