<script setup lang="ts">
import { iconCheck, iconTarget, type IconDefinition } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The hands-on row: what to try in the app; a tick fades in once the user has done it. */
export interface TourCardTaskProps {
  /** Done: the icon turns into an ink tick (it fades in); the row stays grey. */
  done?: boolean | undefined;
  /** The icon while it waits (a target). */
  icon?: IconDefinition | undefined;
}
withDefaults(defineProps<TourCardTaskProps>(), { done: false, icon: () => iconTarget });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="[styles.task, done && styles.taskDone]">
    <span :class="styles.taskIcon" aria-hidden="true">
      <span :class="styles.taskTo"><IconBase :icon="icon" size="sm" /></span>
      <span :class="styles.taskOk"><IconBase :icon="iconCheck" size="sm" /></span>
    </span>
    <span><slot /></span>
  </div>
</template>
