<script setup lang="ts">
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuGroupProps {
  /** The id of the group label (labels the group). */
  labelId: string;
  /** The small uppercase group label. Also the `label` slot. */
  label?: string;
  /** Class of the label. */
  labelClassName?: string | undefined;
}

withDefaults(defineProps<CommandMenuGroupProps>(), { label: undefined, labelClassName: undefined });

defineSlots<{
  /** Replaces `label`. */
  label?(): unknown;
  /** The options. */
  default?(): unknown;
}>();
</script>

<template>
  <div role="group" :aria-labelledby="labelId" :class="styles.group">
    <p :id="labelId" :class="[styles.groupLabel, labelClassName]"><slot name="label">{{ label }}</slot></p>
    <slot />
  </div>
</template>
