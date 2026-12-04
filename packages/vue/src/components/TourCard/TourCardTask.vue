<script setup lang="ts">
import { iconCheck, iconMagicWand, type IconDefinition } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The hands-on row: what to try in the app; it ticks once the user has done it. */
export interface TourCardTaskProps {
  /** Done: the row turns green and its icon a check. */
  done?: boolean | undefined;
  /** The icon while it waits (a magic wand). */
  icon?: IconDefinition | undefined;
}
withDefaults(defineProps<TourCardTaskProps>(), { done: false, icon: () => iconMagicWand });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="[styles.task, done && styles.taskDone]">
    <span :class="styles.taskIcon" aria-hidden="true">
      <span :class="styles.taskTo"><IconBase :icon="icon" :size="14" /></span>
      <span :class="styles.taskOk"><IconBase :icon="iconCheck" :size="14" /></span>
    </span>
    <span><slot /></span>
  </div>
</template>
