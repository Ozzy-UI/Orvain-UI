<script lang="ts">
/** The words of a Glide card. */
export interface TourGlideCopy {
  /** "Step" before the rolling digits. */
  stepWord: string;
  /** What follows the digits ("of 4"). */
  of: string;
  skip: string;
  back: string;
  next: string;
  finish: string;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import RollText from '../../../RollText/RollText.vue';
import { TourCardCounter, TourCardFooter, TourCardHeader, TourCardLine, TourCardSection } from '../../../TourCard';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

/**
 * The body of the Glide tour card: "Step 2 of 4" with rolling digits and Skip, the step's words (default slot),
 * then a round Back, a progress line and an ink Next (Finish on the last step). The `lead` slot sits before the
 * counter. Shared by the three tour families.
 */
const props = withDefaults(
  defineProps<{
    /** The step shown, from 0. */
    index: number;
    total: number;
    copy: TourGlideCopy;
    /** How much of the progress line is filled, 0 to 100. */
    progress: number;
    /** `data-act` on Skip and Back too, for families whose engine reads it. */
    marks?: boolean;
  }>(),
  { marks: false },
);
const emit = defineEmits<{ skip: []; back: []; next: [] }>();
defineSlots<{ default?(): unknown; lead?(): unknown }>();
const last = computed(() => props.index === props.total - 1);
</script>

<template>
  <TourCardSection tight>
    <TourCardHeader>
      <slot name="lead" />
      <TourCardCounter :label="`${copy.stepWord} `" :of="` ${copy.of}`"><template #value><RollText look="digits" :value="String(index + 1)" :class="rollClass" /></template></TourCardCounter>
      <FlatButton variant="tertiary" intent="neutral" size="2xs" pill :left-icon="false" :right-icon="false" v-bind="marks ? { 'data-act': 'skip' } : {}" @click="emit('skip')">{{ copy.skip }}</FlatButton>
    </TourCardHeader>
    <slot />
    <TourCardFooter look="bare">
      <IconButton :size="36" look="soft" shape="round" :icon="iconChevronLeft" v-bind="marks ? { 'data-act': 'back' } : {}" :aria-label="copy.back" :data-tip="copy.back" data-kc="←" :disabled="index === 0" @click="emit('back')" />
      <TourCardLine :value="progress" />
      <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" data-act="next" @click="emit('next')"><template v-if="!last" #swapRightIcon><IconBase :icon="iconChevronRight" :size="16" /></template>{{ last ? copy.finish : copy.next }}</FlatButton>
    </TourCardFooter>
  </TourCardSection>
</template>
