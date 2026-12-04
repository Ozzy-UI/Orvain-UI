<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';

/** The block's root: the dropdown blocks' size container and colour aliases, no minimum height. */
defineSlots<{ default(): unknown }>();
</script>

<template>
  <div :class="[dd.root, styles.root]"><slot /></div>
</template>
