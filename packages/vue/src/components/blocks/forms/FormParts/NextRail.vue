<script setup lang="ts">
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import { NarrowDash } from '../../../NarrowDash';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface NextStep {
  title: string;
  note?: string;
  /** Done: the node ticks and the rail fills to it. */
  done?: boolean;
  /** The step in progress. */
  current?: boolean;
}

/** "What happens next" as a rail of nodes; each node says Done, Next or Later for screen readers. */
defineProps<{ steps: readonly NextStep[] }>();
</script>

<template>
  <ol :class="styles.rail">
    <li v-for="(s, i) in steps" :key="i" :class="clsx(styles.railItem, s.done && styles.railDone, s.current && styles.railCur)">
      <span :class="styles.node" aria-hidden="true"><IconBase v-if="s.done" :icon="iconCheck" :size="11" :stroke-width="2.6" /></span>
      <span :class="styles.railText">
        <b>{{ s.title }}</b>
        <span v-if="s.note"><NarrowDash :text="s.note" figures /></span>
      </span>
      <VisuallyHidden>{{ s.done ? 'Done' : s.current ? 'Next' : 'Later' }}</VisuallyHidden>
    </li>
  </ol>
</template>
