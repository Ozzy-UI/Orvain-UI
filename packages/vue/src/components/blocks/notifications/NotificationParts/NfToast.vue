<script setup lang="ts">
import { computed } from 'vue';
import { enDataNotifications, type NfSnoozeKey, type NfState, type NotificationsStore } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ListToast from '../../lists/ListParts/ListToast.vue';
import { useSnoozeText } from './nfSnoozeText';

/** The ink toast of the card: a message, and Undo when the change can be taken back. Internal to the notifications blocks. */
const props = defineProps<{ state: NfState; store: NotificationsStore }>();
const t = useMessages(enDataNotifications);
const x = useSnoozeText();
const msg = computed(() => {
  const k = props.state.toast;
  if (!k) return '';
  switch (k.kind) {
    case 'archived': return t('data.notifications.toastArchived');
    case 'snoozed': return t('data.notifications.toastSnoozed', { when: x.short(k.arg as NfSnoozeKey, props.state.now) });
    case 'unsnoozed': return t('data.notifications.toastUnsnoozed');
    case 'allRead': return t('data.notifications.allMarkedRead');
    case 'opening': return t('data.notifications.toastOpening', { name: k.arg });
    case 'replied': return t('data.notifications.toastReplied', { name: k.arg.split(' ')[0] ?? k.arg });
    case 'back': return t('data.notifications.toastBack', { count: Number(k.arg) });
    case 'handled': {
      const [how = '', id = ''] = k.arg.split(':');
      const r = props.store.find(id);
      const name = r?.who.split(' ')[0] ?? '';
      const ch = r?.sentence.find((g): g is { ch: string } => typeof g !== 'string' && 'ch' in g)?.ch ?? '';
      return how === 'accept' ? t('data.notifications.toastJoined', { name, channel: ch }) : how === 'decline' ? t('data.notifications.toastDeclined', { name }) : how === 'done' ? t('data.notifications.toastDone', { name }) : t('data.notifications.toastApproved', { name: r?.file?.name ?? '' });
    }
    case 'none': return k.arg === '1' ? t('data.notifications.toastNothingElse') : t('data.notifications.toastNothingDue');
    default: return '';
  }
});
</script>

<template>
  <ListToast v-if="props.state.toast" :key="props.state.toast.id" :undoable="props.state.toast.undo" :message="msg" @undo="props.store.undo()" @done="props.store.closeToast()" />
</template>
