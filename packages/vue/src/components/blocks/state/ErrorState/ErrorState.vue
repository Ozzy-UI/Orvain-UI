<script setup lang="ts">
import { computed } from 'vue';
import { enDataErrorState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import EmptyState from '../EmptyState/EmptyState.vue';
import type { EmptyStateProps } from '../EmptyState/EmptyState.vue';
import { STATE_PRESETS, statePresetCopy } from '../EmptyState/statePresets';

/** Visual preset of EmptyState for failures. */
export type ErrorStateProps = Omit<EmptyStateProps, 'title'> & {
  /** Title heading. Default `data.errorState.title` ("Something went wrong"). */
  title?: string;
};

const props = withDefaults(defineProps<ErrorStateProps>(), {
  illustration: STATE_PRESETS.error.illustration,
  title: undefined,
});

const t = useMessages(enDataErrorState);
const copy = computed(() => statePresetCopy('error', t));
const titleText = computed(() => props.title ?? copy.value.title);

defineSlots<{
  /** Custom leading visual, drawn bare. Replaces the `illustration`. */
  icon?(): unknown;
  actions?(): unknown;
  footer?(): unknown;
  /** Replaces `title` inside the level-3 heading. */
  title?(): unknown;
  /** Replaces `description`. */
  description?(): unknown;
}>();
</script>

<template>
  <EmptyState v-bind="{ ...props, title: titleText }">
    <template v-if="$slots.icon" #icon><slot name="icon" /></template>
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
  </EmptyState>
</template>
