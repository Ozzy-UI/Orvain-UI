<script lang="ts">
import type { NotificationInboxProps } from '../NotificationParts/NotificationInbox.vue';

export type TabbedInboxBlockProps = Omit<NotificationInboxProps, 'variant'>;
</script>

<script setup lang="ts">
import type { NfEventType } from '@orvain/utils';
import NotificationInbox from '../NotificationParts/NotificationInbox.vue';

/** See the React component. */
const props = defineProps<TabbedInboxBlockProps>();
const emit = defineEmits<{
  retry: [];
  /** What the person did: `open`, `read`, `unread`, `archive`, `snooze`, `unsnooze`, `markAll`, `react`, `follow`, `join`, `reply`. */
  event: [type: NfEventType, id: string | null, value?: string];
}>();
</script>

<template>
  <NotificationInbox v-bind="props" variant="tabbed" @event="(type, id, value) => emit('event', type, id, value)" @retry="emit('retry')" />
</template>
