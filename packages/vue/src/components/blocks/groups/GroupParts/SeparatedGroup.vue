<script setup lang="ts">
import ButtonGroup from '../../../ButtonGroup/ButtonGroup.vue';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import type { ToggleItem } from './ConnectedGroup.vue';

/** Separated pills 8px apart: the shared ButtonGroup (separated look) in the block's colours; each toggles on its own and a tick grows in when it is on. */
defineProps<{ labelledBy: string; items: readonly ToggleItem[]; pressed: readonly string[] }>();
const emit = defineEmits<{ toggle: [key: string] }>();
</script>

<template>
  <ButtonGroup
    :class="styles.bg"
    :aria-labelledby="labelledBy"
    look="separated"
    :size="32"
    selection="multi"
    :model-value="pressed"
    :items="items.map((it) => ({ value: it.key, label: it.label, 'aria-label': it.name }))"
    @press="emit('toggle', $event)"
  />
</template>
