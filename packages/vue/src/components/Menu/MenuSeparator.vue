<script setup lang="ts">
import styles from '@orvain/styles/components/Menu/Menu.module.css';

/** A rule between groups of rows in a Menu (`role="separator"`). Attributes land on the rule. */
export type MenuSeparatorProps = Record<string, never>;
</script>

<template>
  <div role="separator" :class="styles.separator" />
</template>
