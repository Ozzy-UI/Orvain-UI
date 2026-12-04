<script setup lang="ts">
import { computed } from 'vue';
import { NF_ACCENT_TABS, NF_TABS, enDataNotifications, nfTabCount, type NfState, type NotificationsStore } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import HorizontalTabMenu from '../../../HorizontalTabMenu/HorizontalTabMenu.vue';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** Underlined tabs (APG tabs, automatic activation): one bar slides to the picked tab and the counts roll. Internal to the notifications blocks. */
const props = defineProps<{ state: NfState; store: NotificationsStore; label: string; panelId: string; tabId: (v: string) => string }>();
const t = useMessages(enDataNotifications);
const KEY = { all: 'tabAll', men: 'tabMentions', fol: 'tabFollowing', unread: 'tabUnread', inbox: 'tabInbox', later: 'tabLater' } as const;
const tabs = computed(() => NF_TABS[props.state.variant]);
const items = computed(() =>
  tabs.value.map((v) => ({ label: t(`data.notifications.${KEY[v as keyof typeof KEY]}`), ...(nfTabCount(props.state, v) ? { count: nfTabCount(props.state, v) } : {}), id: props.tabId(v), panelId: props.panelId, ...(NF_ACCENT_TABS[props.state.variant].includes(v) ? { countLook: 'brand' as const } : {}) })),
);
</script>

<template>
  <div :class="styles.utabs">
    <HorizontalTabMenu appearance="underline" roll-count count-look="pill" :aria-label="props.label" :items="items" :model-value="Math.max(0, tabs.indexOf(props.state.tab))" @value-change="(i: number) => props.store.setTab(tabs[i] ?? '')" />
  </div>
</template>
