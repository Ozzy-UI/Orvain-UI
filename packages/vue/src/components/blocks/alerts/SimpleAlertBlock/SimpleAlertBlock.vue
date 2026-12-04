<script lang="ts">
import type { AlertBlockProps } from '../AlertParts/types';

/**
 * Simple alert, refined: one card at full width with a tinted status square, the title and one meta line ("Closes in 6 s", "Paused", "Stays until you close it"); a 3px bar along the bottom edge is the countdown. Closing it leaves a quiet "Alert closed, Show again" line.
 */
export type SimpleAlertBlockProps = AlertBlockProps;
</script>

<script setup lang="ts">
import type { AlertStatus } from '@orvain/utils';
import AlertView from '../AlertParts/AlertView.vue';

const props = withDefaults(defineProps<SimpleAlertBlockProps>(), {
  status: 'success',
  long: false,
  showStatusSwitch: true,
  copy: undefined,
  labels: undefined,
  className: undefined,
});
const emit = defineEmits<{
  statusSelect: [status: AlertStatus];
  dismiss: [status: AlertStatus];
  showAgain: [status: AlertStatus];
  action: [action: string, status: AlertStatus];
  toggle: [open: boolean, status: AlertStatus];
}>();
</script>

<template>
  <AlertView
    kind="simple"
    look="refined"
    v-bind="props"
    @status-select="(status) => emit('statusSelect', status)"
    @dismiss="(status) => emit('dismiss', status)"
    @show-again="(status) => emit('showAgain', status)"
    @action="(action, status) => emit('action', action, status)"
    @toggle="(open, status) => emit('toggle', open, status)"
  />
</template>
