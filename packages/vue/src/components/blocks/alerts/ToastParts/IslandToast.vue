<script setup lang="ts">
import CountdownRing from './CountdownRing.vue';
import type { PillStatus } from './pill';
import ToastFace from './ToastFace.vue';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

/**
 * A timed island toast a block shows in place (the "2 archived · Undo" kind): the shared ink pill and toast face,
 * with the ring running down while the action can still be taken. The caller places it and removes it when the
 * time is up. Slots: `title`, `action`, `actionIcon`.
 */
withDefaults(defineProps<{
  dismissLabel: string;
  /** How long the toast stays, in ms: the ring runs down over it. */
  duration: number;
  /** The case the pill tells: its disc's colour and mark. Default `info`. */
  status?: PillStatus;
}>(), { status: 'info' });
const emit = defineEmits<{ action: []; dismiss: [] }>();
defineSlots<{ title?(): unknown; action?(): unknown; actionIcon?(): unknown }>();
</script>

<template>
  <div :class="[styles.island, styles['intent-info']]" data-timed="" :style="{ '--t-duration': `${duration}ms` }">
    <ToastFace look="island" :dismiss-label="dismissLabel" @action="emit('action')" @dismiss="emit('dismiss')">
      <template #mark><CountdownRing :status="status" /></template>
      <template #title><slot name="title" /></template>
      <template v-if="$slots.action" #action><slot name="action" /></template>
      <template v-if="$slots.actionIcon" #actionIcon><slot name="actionIcon" /></template>
    </ToastFace>
  </div>
</template>
