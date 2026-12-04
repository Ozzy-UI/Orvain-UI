<script setup lang="ts">
import { iconCheck } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** Follow back, and Following once it is pressed. Internal to the notifications blocks. */
const props = defineProps<{ store: NotificationsStore; item: NfItem }>();
const t = useMessages(enDataNotifications);
</script>

<template>
  <FlatButton v-if="props.item.following" variant="white" size="xs" pill :left-icon="false" :right-icon="false" data-act="fol" :tabindex="-1" aria-pressed="true" @click="props.store.follow(props.item.id)">
    <span :class="styles.sw"><IconBase :icon="iconCheck" :size="14" :stroke-width="2" />{{ t('data.notifications.following') }}</span>
  </FlatButton>
  <FlatButton v-else variant="primary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" data-act="fol" :tabindex="-1" aria-pressed="false" @click="props.store.follow(props.item.id)">
    <span :class="styles.sw">{{ t('data.notifications.followBack') }}</span>
  </FlatButton>
</template>
