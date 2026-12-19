<script setup lang="ts">
import CanvasNodePort from '../../../CanvasNode/CanvasNodePort.vue';
import parts from '@orvain/styles/components/blocks/canvas/FlowConnector/FlowConnectorParts.module.css';

/** The static wire into a card from the one before it: a hairline with a CanvasNodePort at each end. Internal. */
defineProps<{
  /** `solid` once the step before it is done, `dash` while data is on its way. */
  state: 'solid' | 'dash';
  /** Two port ids (a wire needs one at each end). */
  portIds: [string, string];
}>();
</script>

<template>
  <span :class="parts.wire" :data-state="state" aria-hidden="true">
    <CanvasNodePort :port-id="portIds[0]" side="start" wired :reached="state === 'solid'" />
    <CanvasNodePort :port-id="portIds[1]" side="end" wired :reached="state === 'solid'" />
  </span>
</template>
