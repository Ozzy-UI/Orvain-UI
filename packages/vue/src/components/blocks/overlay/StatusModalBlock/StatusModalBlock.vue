<script setup lang="ts">
import { StatusModalView } from '../StatusModalParts';
import type { StatusModalBlockEmits, StatusModalBlockProps } from '../StatusModalParts';

export type { StatusModalBlockProps };

/**
 * Status modal (refined): a notice of one status (error, warning, success or information) opened from the button on a page. A real dialog or alert dialog on a 40% scrim with a 5px blur: focus moves in and is trapped, Escape or Cancel closes it and focus returns to the button. No ×. "Don't show this again" is remembered per notice (with "Turn on" on the page), and the action answers with a toast, with Undo for a delete. On a phone the dialog is a floating bottom sheet.
 */
const props = withDefaults(defineProps<StatusModalBlockProps>(), {
  status: undefined,
  defaultStatus: undefined,
  showStatusSwitch: undefined,
  content: undefined,
  noticeId: undefined,
});
const emit = defineEmits<StatusModalBlockEmits>();
</script>

<template>
  <StatusModalView
    v-bind="props"
    look="refined"
    @update:status="emit('update:status', $event)"
    @status-change="emit('statusChange', $event)"
    @confirm="emit('confirm', $event)"
    @cancel="emit('cancel', $event)"
    @undo="emit('undo', $event)"
  />
</template>
