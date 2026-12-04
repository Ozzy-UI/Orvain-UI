<script setup lang="ts">
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuListProps {
  /** The listbox id (the search field's `aria-controls`). */
  id: string;
}

defineProps<CommandMenuListProps>();

defineSlots<{
  /** The groups and options. */
  default?(): unknown;
}>();
</script>

<template>
  <div :id="id" role="listbox" :class="styles.list"><slot /></div>
</template>
