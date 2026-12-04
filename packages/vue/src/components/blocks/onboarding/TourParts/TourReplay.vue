<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { tourParts } from './styles';

/**
 * The replay pill at the foot of a tour stage, shown once the tour is left: replay from the start, or resume
 * where it was left (the label is the default slot). Shared by the three tour families; a family sets its layer
 * with --tour-replay-z.
 */
const props = withDefaults(
  defineProps<{
    /** The family's refresh glyph. */
    icon: IconSource;
    /** Faded out and out of reach while a tour runs. */
    hidden: boolean;
    /** `data-tour-keep` (the family's engine keeps it out of the dim). */
    keep?: boolean;
    /** Marks it as where focus returns when the tour ends (`data-return`). */
    returnHere?: boolean;
  }>(),
  { keep: false, returnHere: false },
);
const emit = defineEmits<{ (e: 'click', ev: MouseEvent): void }>();
defineSlots<{ default?(): unknown }>();
const marks = () => ({ ...(props.keep ? { 'data-tour-keep': '' } : {}), ...(props.returnHere ? { 'data-return': '' } : {}) });
</script>

<template>
  <FlatButton variant="primary" intent="neutral" size="xsm" pill :right-icon="false" :class="tourParts.replay" v-bind="marks()" :hidden="hidden" @click="(e: MouseEvent) => emit('click', e)">
    <template #swapLeftIcon><IconBase :icon="icon" :size="16" /></template>
    <slot />
  </FlatButton>
</template>
