<script setup lang="ts">
import { clsx } from 'clsx';
import CloseButton from '../../../../internal/CloseButton.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

/** Class hooks a block adds on top of the face's own (its container queries, motion and focus rules key on them). */
export interface ToastFaceClasses {
  root?: string | undefined;
  mark?: string | undefined;
  action?: string | undefined;
  close?: string | undefined;
  text?: string | undefined;
}

/**
 * The words of the ink island pill. The base Toast and the Toast blocks draw their island through this part, so there
 * is no second drawing; its CSS lives in the Toast module. The toast card is the raised Alert.
 * Slots: `title`, `description`, `mark` (what runs inside the island ring), `action` (the action's label), `actionIcon`.
 */
withDefaults(
  defineProps<{
    /** `island`: the words of the ink pill (ring, words, action, dismiss), drawn inside the pill the caller owns. */
    look: 'island';
    /** Id of the title, for `aria-labelledby` on the toast. */
    titleId?: string | undefined;
    /** `island`: a new key replays the words' fade-in. */
    textKey?: string | undefined;
    actionAttrs?: Record<string, unknown> | undefined;
    dismissLabel: string;
    dismissAttrs?: Record<string, unknown> | undefined;
    classes?: ToastFaceClasses;
  }>(),
  { titleId: undefined, textKey: undefined, actionAttrs: undefined, dismissAttrs: undefined, classes: () => ({}) },
);
const emit = defineEmits<{ action: []; dismiss: []; escape: [] }>();
defineSlots<{
  title?(): unknown;
  description?(): unknown;
  mark?(): unknown;
  action?(): unknown;
  actionIcon?(): unknown;
}>();
defineOptions({ inheritAttrs: false });
</script>

<template>
  <template v-if="look === 'island'">
    <span :class="clsx(styles.islandRing, classes.mark)" aria-hidden="true">
      <slot name="mark" />
    </span>
    <span :key="textKey" :class="clsx(styles.islandText, classes.text)">
      <span :id="titleId"><slot name="title" /></span>
      <span v-if="$slots.description" :class="styles.islandDesc"><slot name="description" /></span>
    </span>
    <FlatButton v-if="$slots.action" variant="secondary" surface="ink" size="xs" pill :left-icon="false" :right-icon="false" :class="clsx(styles.islandAction, classes.action)" v-bind="actionAttrs" @click="emit('action')" @keydown.escape.prevent="emit('escape')">
      <template v-if="$slots.actionIcon" #swapLeftIcon><slot name="actionIcon" /></template>
      <slot name="action" />
    </FlatButton>
    <CloseButton :label="dismissLabel" shape="round" intent="inverseOnDark" :class="clsx(styles.islandClose, classes.close)" v-bind="dismissAttrs" @click="emit('dismiss')" @keydown.escape.prevent="emit('escape')" />
  </template>
</template>
