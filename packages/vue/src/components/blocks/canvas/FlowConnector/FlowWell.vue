<script setup lang="ts">
import parts from '@orvain/styles/components/blocks/canvas/FlowConnector/FlowConnectorParts.module.css';

/** A well: one part of a node's body, one inset in from the card edge. Internal. */
defineProps<{
  /** A small label at the top of the well ("Inputs"). */
  label?: string;
}>();
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="parts.well">
    <div v-if="label != null" :class="parts.wellLabel">{{ label }}</div>
    <slot />
  </div>
</template>
