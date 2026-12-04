<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';

/** The white card, `width` px at most. */
defineProps<{ width: number; label: string }>();
defineSlots<{ default(): unknown }>();
</script>

<template>
  <section :class="styles.shell" :style="{ '--g-w': `${width}px` }" :aria-label="label">
    <slot />
  </section>
</template>
