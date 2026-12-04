<script setup lang="ts">
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';

export interface CapsuleOption {
  value: string;
  label: string;
  /** Muted words after the label (a price, a count). */
  suffix?: string | undefined;
  disabled?: boolean | undefined;
}

/** A capsule radio group with a sliding thumb (the library's SegmentedControl: one tab stop, arrows move and select). */
const props = defineProps<{
  options: CapsuleOption[];
  value: string;
  label: string;
  /** Ignored: every capsule is the 2xs pill now. */
  rect?: boolean;
}>();
const emit = defineEmits<{ change: [value: string] }>();
</script>

<template>
  <SegmentedControl
    size="2xs"
    pill
    fit="content"
    :full-width="false"
    :aria-label="label"
    :items="props.options.map((o) => ({ value: o.value, label: o.label, ...(o.suffix ? { count: o.suffix } : {}), ...(o.disabled ? { disabled: true } : {}) }))"
    :model-value="value"
    @value-change="(next: string) => emit('change', next)"
  />
</template>
