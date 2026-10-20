<script setup lang="ts">
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuSectionHeaderProps {
  label: string;
  /** Referenced by the group's aria-labelledby (set by CommandMenuGroup). */
  id?: string;
}

defineProps<CommandMenuSectionHeaderProps>();
</script>

<template>
  <div :id="id" :class="clsx(styles.sectionHeader)">
    <span :class="styles.sectionHeaderLabel">{{ label }}</span>
  </div>
</template>
