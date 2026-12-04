<script setup lang="ts">
import { iconAlarm, iconCalendar, iconClock } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import ListTip from '../../lists/ListParts/ListTip.vue';
import { PopMenu } from '../../textareas/TextAreaParts';
import { useMenu } from '../../textareas/TextAreaParts/menuTrigger';
import { SNOOZE_KEYS, useSnoozeText } from './nfSnoozeText';
import ta from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** The Snooze button and its APG menu: Later today, Tomorrow, Next week, each with its time. Internal to the notifications blocks. */
const props = defineProps<{ store: NotificationsStore; item: NfItem; now: Date }>();
const emit = defineEmits<{ hold: [on: boolean] }>();
const t = useMessages(enDataNotifications);
const x = useSnoozeText();
const m = useMenu('menu');
const close = (restore: boolean) => {
  m.close(restore);
  emit('hold', false);
};
const toggle = () => {
  m.open.value = !m.open.value;
  emit('hold', m.open.value);
};
const pick = (k: (typeof SNOOZE_KEYS)[number]) => {
  close(false);
  props.store.snooze(props.item.id, k);
};
</script>

<template>
  <span :ref="(el) => (m.anchor.value = el as HTMLElement | null)" :class="styles.anch">
    <ListTip :label="t('data.notifications.snooze')" shortcut="H">
      <IconButton :ref="(r: any) => m.setEl(r?.$el ?? r)" :size="28" shape="round" :icon="iconAlarm" data-act="snz" :tabindex="-1" aria-haspopup="menu" :aria-expanded="m.open.value" :aria-label="t('data.notifications.snooze')" @click.stop="toggle" />
    </ListTip>
    <PopMenu :open="m.open.value" :anchor="m.anchor.value" :trigger="m.btn.value" :label="t('data.notifications.snoozeUntil')" below align-end :class-name="ta.menuCard" @close="close">
      <DropdownMenuItem v-for="k in SNOOZE_KEYS" :key="k" :row-size="40" :show-checkbox="false" :show-sub-label="false" :label="x.label(k)" show-arrow :data-k="k" @click="pick(k)">
        <template #leading><IconBase :icon="k === 'later' ? iconClock : iconCalendar" :size="18" :stroke-width="1.6" /></template>
        <template #swapArrow><span :class="styles.menuMeta">{{ x.when(k, props.now) }}</span></template>
      </DropdownMenuItem>
    </PopMenu>
  </span>
</template>
