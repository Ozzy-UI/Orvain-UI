<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/nav/PagerBlocks/PagerBlocks.module.css';
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="styles.card"><slot /></div>
</template>
