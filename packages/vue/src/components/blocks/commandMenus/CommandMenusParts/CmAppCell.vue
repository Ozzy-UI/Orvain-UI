<script setup lang="ts">
import { computed } from 'vue';
import type { CmAppKey, CmRow } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import CmGl from './CmGl.vue';
import CmLeadView from './CmLeadView.vue';
import { CM_LEAD_PX, type CmOptionProps } from './CmBits';

/** One app of the launcher grid: the app tile with its progress ring and done tick, its name and, when off, "Connect".
 *  The one cell part: it takes hover, active and focus from the same row tokens as a command row. */
const props = defineProps<{
  /** The option attributes of the cell (`cmOption(..., styles.cell)`). */
  option: Omit<CmOptionProps, 'className'> & { className?: string };
  row: CmRow;
  /** The app is connected; off it is drawn quiet with a "Connect" word. */
  on: boolean;
  /** The app is connecting (the ring runs). */
  busy: boolean;
  /** The app just connected (the tick shows). */
  just: boolean;
  /** The word under an app that is not connected. */
  connectLabel: string;
  /** The cell's description for assistive tech. */
  description: string;
}>();
const base = computed(() => (props.option as unknown as { class?: unknown }).class);
</script>

<template>
  <div v-bind="option" :class="[base, !on && styles.off, busy && styles.busy, just && styles.just]" :aria-description="description">
    <span :class="styles.tw">
      <CmLeadView :lead="{ tile: row.tile as CmAppKey }" :px="CM_LEAD_PX.cell" />
      <svg :class="styles.ring" viewBox="0 0 58 58" aria-hidden="true">
        <circle cx="29" cy="29" r="27" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" />
      </svg>
      <span :class="styles.okdot"><CmGl name="tick" /></span>
    </span>
    <span :class="styles.nm">{{ row.t }}</span>
    <span v-if="!on" :class="styles.st">{{ connectLabel }}</span>
  </div>
</template>
