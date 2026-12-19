<script setup lang="ts">
import { computed } from 'vue';
import { TOUR_CARD_WIDTH, enDataTourSpotlight } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { defaultSteps, RefinedCard, TourStage, useTourSpotlight, type TourEndReason, type TourSpotlightStep } from '../TourSpotlightParts';

export interface TourSpotlightBlockProps {
  /** The steps of the tour; each one names the control it points at, its picture and its words. Defaults to the three-step "What's new". */
  steps?: readonly TourSpotlightStep[] | undefined;
  /** The photo of the first step. */
  heroSrc?: string | undefined;
  /** The profile picture in the page's bar. */
  avatarSrc?: string | undefined;
  /** Where "Learn more" goes. */
  learnMoreHref?: string | undefined;
  /** Start the tour on mount. Default true. */
  autoStart?: boolean | undefined;
}

/** Tour Spotlight: the image card as a three-step "What's new". Every step has its own picture (the block's photo, then pictures drawn in the product's style) and its own target; the cut-out slides from one control to the next and the card flips and shifts to stay inside the stage. Focus moves into the card, Back and Next keep it there, Escape ends the tour and returns focus. */
const props = withDefaults(defineProps<TourSpotlightBlockProps>(), { steps: undefined, heroSrc: undefined, avatarSrc: undefined, learnMoreHref: undefined, autoStart: true });
const emit = defineEmits<{
  /** Fires when a step is shown, with its index. */
  stepChange: [index: number];
  /** Fires when the tour ends: finished, skipped or paused. */
  end: [reason: TourEndReason];
}>();
const t = useMessages(enDataTourSpotlight);
const list = computed(() => props.steps ?? defaultSteps(t));
const ctl = useTourSpotlight({
  steps: () => list.value,
  t,
  width: TOUR_CARD_WIDTH,
  autoStart: () => props.autoStart,
  onStepChange: (i) => emit('stepChange', i),
  onEnd: (r) => emit('end', r),
});
</script>

<template>
  <TourStage
    :ctl="ctl"
    :t="t"
    :avatar-src="avatarSrc"
  >
    <template #card="{ titleId, bodyId }">
      <RefinedCard :ctl="ctl" :t="t" :title-id="titleId" :body-id="bodyId" :hero-src="heroSrc" :learn-more-href="learnMoreHref" />
    </template>

  </TourStage>
</template>
