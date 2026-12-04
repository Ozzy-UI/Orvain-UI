<script setup lang="ts">
import { computed } from 'vue';
import type { IconDefinition } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { TourCardEyebrow, TourCardFooter, TourCardHeader, TourCardProgress, TourCardSection, TourCardTask } from '../../../TourCard';

/**
 * The body of the Hands-on tour card: "Try it" with the step pips, the step's words (default slot) and the task
 * row, then Back, Skip tour and Next (a quiet "Skip step" while the task waits). Shared by the three tour families.
 */
const props = withDefaults(
  defineProps<{
    /** The step shown, from 0. */
    index: number;
    total: number;
    /** "Try it" on a step that asks you to do something, "Step 2" otherwise. */
    eyebrow: string;
    /** The thing to do (or, once done, the well-done line); none on a step that only shows. */
    task?: string | undefined;
    taskDone?: boolean;
    /** The task row's icon while it waits (TourCardTask's magic wand by default). */
    taskIcon?: IconDefinition | undefined;
    /** The step still waits for you: Next becomes a quiet "Skip step". */
    waiting: boolean;
    backLabel: string;
    skipTourLabel: string;
    nextLabel: string;
    finishLabel: string;
    skipStepLabel: string;
    skipFinishLabel: string;
    /** `data-act` on Back and Skip too, for families whose engine reads it. */
    marks?: boolean;
  }>(),
  { task: undefined, taskDone: false, taskIcon: undefined, marks: false },
);
const emit = defineEmits<{ back: []; skip: []; next: [] }>();
defineSlots<{ default?(): unknown }>();
const last = computed(() => props.index === props.total - 1);
</script>

<template>
  <TourCardSection tight>
    <TourCardHeader>
      <TourCardEyebrow>{{ eyebrow }}</TourCardEyebrow>
      <TourCardProgress :current="index" :total="total" />
    </TourCardHeader>
    <slot />
    <TourCardTask v-if="task != null" :done="taskDone" v-bind="taskIcon ? { icon: taskIcon } : {}">{{ task }}</TourCardTask>
  </TourCardSection>
  <TourCardFooter look="row">
    <FlatButton variant="tertiary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" v-bind="marks ? { 'data-act': 'back' } : {}" :disabled="index === 0" @click="emit('back')">{{ backLabel }}</FlatButton>
    <FlatButton variant="tertiary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" v-bind="marks ? { 'data-act': 'skip' } : {}" @click="emit('skip')">{{ skipTourLabel }}</FlatButton>
    <FlatButton v-if="waiting" variant="tertiary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" data-act="next" @click="emit('next')">{{ last ? skipFinishLabel : skipStepLabel }}</FlatButton>
    <FlatButton v-else variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" data-act="next" @click="emit('next')">{{ last ? finishLabel : nextLabel }}</FlatButton>
  </TourCardFooter>
</template>
