<script setup lang="ts">
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';

/** The 36px capsule (APG radio group) whose thumb slides to the checked option. Internal to the range blocks. */
const props = defineProps<{
  /** The group's accessible name. */
  label: string;
  options: readonly { value: string; text: string }[];
  /** The checked option's value. */
  value: string;
}>();
const emit = defineEmits<{ change: [value: string] }>();
</script>

<template>
  <SegmentedControl :full-width="false" pill size="36" :aria-label="props.label" :items="props.options.map((o) => ({ value: o.value, label: o.text }))" :model-value="props.value" @value-change="(v: string) => emit('change', v)" />
</template>
