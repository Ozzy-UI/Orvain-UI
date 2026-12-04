<script setup lang="ts">
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import { rs } from './styles';

/** A small radio group of choices (a time, a day, a range): a SegmentedControl, arrows move and select. */
defineProps<{ label: string; options: readonly string[]; value: string }>();
const emit = defineEmits<{ change: [value: string] }>();
</script>

<template>
  <SegmentedControl
    size="2xs"
    pill
    fit="content"
    :full-width="false"
    :class="rs.chips"
    :aria-label="label"
    :model-value="value"
    :items="options.map((o) => ({ value: o, label: o }))"
    @update:model-value="(v: string) => emit('change', v)"
  />
</template>
