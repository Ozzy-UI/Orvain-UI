<script setup lang="ts">
import StepBullet from '../../../StepBullet/StepBullet.vue';
import StepConnector from '../../../StepConnector/StepConnector.vue';
import { NarrowDash } from '../../../NarrowDash';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface NextStep {
  title: string;
  note?: string;
  /** Done: the bullet ticks. */
  done?: boolean;
  /** The step in progress. */
  current?: boolean;
}

/** "What happens next" as a rail of step bullets; each node says Done, Next or Later for screen readers. */
defineProps<{ steps: readonly NextStep[] }>();
</script>

<template>
  <ol :class="styles.rail">
    <li v-for="(s, i) in steps" :key="i" :class="styles.railItem">
      <StepBullet as="span" size="sm" :class="styles.node" :number="i + 1" :state="s.done ? 'done' : s.current ? 'current' : 'upcoming'" aria-hidden="true" />
      <StepConnector v-if="i < steps.length - 1" orientation="vertical" :class="styles.railLine" />
      <span :class="styles.railText">
        <b>{{ s.title }}</b>
        <span v-if="s.note"><NarrowDash :text="s.note" figures /></span>
      </span>
      <VisuallyHidden>{{ s.done ? 'Done' : s.current ? 'Next' : 'Later' }}</VisuallyHidden>
    </li>
  </ol>
</template>
