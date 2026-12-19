<script lang="ts">
/** The words of a Refined card. */
export interface TourRefinedCopy {
  back: string;
  next: string;
  /** Next on the last step ("Finish", "Got it"). */
  last: string;
  skipTour: string;
  /** The progress's accessible name ("2 of 4"). */
  progress: string;
  /** The key hint on the close tip. */
  closeKey: string;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { TourCardClose, TourCardFooter, TourCardProgress, TourCardSection, TourCardText } from '../../../TourCard';

/**
 * The Refined tour card, shared by the three families: an optional picture (`hero` slot) or guide (`guide` slot),
 * the words (default slot), a close, then the segments with "2 of 4", Back and Next (the last label on the last
 * step).
 */
const props = withDefaults(
  defineProps<{
    /** The step shown, from 0. */
    index: number;
    total: number;
    copy: TourRefinedCopy;
    /** `data-act` on Back, Next and the close, for families whose engine reads it. */
    marks?: boolean;
    /** Centre the words (a card with a picture). */
    centered?: boolean;
    /** The close as a soft button, after the footer in the tab order (a card with a picture). */
    softClose?: boolean;
  }>(),
  { marks: false, centered: false, softClose: false },
);
const emit = defineEmits<{ back: []; next: []; skip: [] }>();
defineSlots<{ default?(): unknown; hero?(): unknown; guide?(): unknown }>();
const last = computed(() => props.index === props.total - 1);
const closeAttrs = computed(() => ({ ...(props.softClose ? { look: 'soft' as const } : {}), ...(props.marks ? { 'data-act': 'skip' } : {}) }));
</script>

<template>
  <slot name="hero" />
  <TourCardSection>
    <slot name="guide" />
    <TourCardText :align="centered ? 'center' : 'start'"><slot /></TourCardText>
    <TourCardClose v-if="!softClose" v-bind="closeAttrs" :aria-label="copy.skipTour" :data-tip="copy.skipTour" :data-kc="copy.closeKey" @click="emit('skip')" />
  </TourCardSection>
  <TourCardFooter>
    <template #progress><TourCardProgress :current="index" :total="total" :label="copy.progress" /></template>
    <FlatButton variant="tertiary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" v-bind="marks ? { 'data-act': 'back' } : {}" :disabled="index === 0" @click="emit('back')">{{ copy.back }}</FlatButton>
    <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" data-act="next" @click="emit('next')">{{ last ? copy.last : copy.next }}</FlatButton>
  </TourCardFooter>
  <TourCardClose v-if="softClose" v-bind="closeAttrs" :aria-label="copy.skipTour" :data-tip="copy.skipTour" :data-kc="copy.closeKey" @click="emit('skip')" />
</template>
