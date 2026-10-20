<script setup lang="ts">
import { computed } from 'vue';
import { formEntries, formValueFilled } from '@orvain/utils';
import styles from '@orvain/styles/internal/FormValue.module.css';

/**
 * The native side of a picker: hidden inputs that carry its value into
 * `FormData` / a native submit, and, when `required`, a validation proxy.
 * Same contract as React's `FormValue` (internal/formField.tsx), which
 * explains the proxy: `type="hidden"` inputs never take part in constraint
 * validation, so a transparent, out-of-flow `required` text input does, and
 * hands focus to the field's control when the browser reports the error.
 */
// `complete` must stay undefined when absent (Vue reads an absent boolean prop as false).
const props = withDefaults(defineProps<{
  /** Field name; without it nothing is submitted. */
  name?: string | undefined;
  form?: string | undefined;
  /** A string submits one entry (also when empty); a list submits one entry per item. */
  value: string | readonly string[] | null | undefined;
  required?: boolean | undefined;
  /** Whether `required` is met; defaults to "has a non-empty entry". */
  complete?: boolean | undefined;
  /** A disabled field submits nothing and skips validation, like a native control. */
  disabled?: boolean | undefined;
}>(), { complete: undefined });

/** Where the browser's "please fill in this field" focus should land. */
const emit = defineEmits<{ (e: 'focusRequest'): void }>();

const entries = computed(() => formEntries(props.value));
const filled = computed(() => props.complete ?? formValueFilled(props.value));
</script>

<template>
  <template v-if="name != null">
    <input
      v-for="(entry, i) in entries"
      :key="`${i}:${entry}`"
      type="hidden"
      :name="name"
      :form="form"
      :value="entry"
      :disabled="disabled"
    />
  </template>
  <input
    v-if="required"
    :class="styles.validityProxy"
    :form="form"
    :value="filled ? 'filled' : ''"
    required
    :disabled="disabled"
    tabindex="-1"
    aria-hidden="true"
    autocomplete="off"
    @focus="emit('focusRequest')"
  />
</template>
