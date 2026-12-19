<script setup lang="ts">
import { computed } from 'vue';
import { iconAlarm, iconCalendar, iconClock } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import FeedMenu from '../../activityFeed/FeedParts/FeedMenu.vue';
import { SNOOZE_KEYS, useSnoozeText } from './nfSnoozeText';

/** The Snooze button and its menu (the shared FeedMenu): Later today, Tomorrow, Next week, each with its time at the row's end. Internal to the notifications blocks. */
const props = defineProps<{ store: NotificationsStore; item: NfItem; now: Date }>();
const emit = defineEmits<{ hold: [on: boolean] }>();
const t = useMessages(enDataNotifications);
const x = useSnoozeText();
const items = computed(() => SNOOZE_KEYS.map((k) => ({ key: k, label: x.label(k), icon: k === 'later' ? iconClock : iconCalendar, meta: x.when(k, props.now) })));
</script>

<template>
  <FeedMenu :label="t('data.notifications.snooze')" shortcut="H" act="snz" :icon="iconAlarm" :items="items" @open-change="(on: boolean) => emit('hold', on)" @select="(k: string) => props.store.snooze(props.item.id, k as (typeof SNOOZE_KEYS)[number])" />
</template>
