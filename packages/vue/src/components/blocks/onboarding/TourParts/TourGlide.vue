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
 * The body of the Glide tour card: "Step 02 / 04" with rolling digits and Skip, the step's words (default slot),
 * then a round Back, a progress line and an ink Next (Finish on the last step). The `lead` slot sits before the
 * counter. Shared by the three tour families.
 */
const props = withDefaults(
  defineProps<{
    /** The step shown, from 0. */
    index: number;
    total: number;
    /** "Step" before the rolling digits. */
    stepWord: string;
    /** What follows the digits ("/ 04"). */
    of: string;
    skipLabel: string;
    backLabel: string;
    nextLabel: string;
    finishLabel: string;
    /** How much of the progress line is filled, 0 to 100. */
    progress: number;
    /** `data-act` on Skip and Back too, for families whose engine reads it. */
    marks?: boolean;
    /** A class on Next for the last step. */
    lastClassName?: string | undefined;
  }>(),
  { marks: false, lastClassName: undefined },
);
const emit = defineEmits<{ skip: []; back: []; next: [] }>();
defineSlots<{ default?(): unknown; lead?(): unknown }>();
const pad = (v: number) => String(v).padStart(2, '0');
const last = computed(() => props.index === props.total - 1);
</script>

<template>
  <TourCardSection tight>
    <TourCardHeader>
      <slot name="lead" />
      <TourCardCounter :label="stepWord" :of="of"><template #value><RollText look="digits" :value="pad(index + 1)" :class="rollClass" /></template></TourCardCounter>
      <FlatButton variant="tertiary" intent="neutral" size="2xs" pill :left-icon="false" :right-icon="false" v-bind="marks ? { 'data-act': 'skip' } : {}" @click="emit('skip')">{{ skipLabel }}</FlatButton>
    </TourCardHeader>
    <slot />
    <TourCardFooter look="bare">
      <IconButton :size="36" look="soft" shape="round" :icon="iconChevronLeft" v-bind="marks ? { 'data-act': 'back' } : {}" :aria-label="backLabel" :data-tip="backLabel" data-kc="←" :disabled="index === 0" @click="emit('back')" />
      <TourCardLine :value="progress" />
      <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="last ? lastClassName : undefined" data-act="next" @click="emit('next')"><template v-if="!last" #swapRightIcon><IconBase :icon="iconChevronRight" :size="16" /></template>{{ last ? finishLabel : nextLabel }}</FlatButton>
    </TourCardFooter>
  </TourCardSection>
</template>
