<script setup lang="ts">
import { computed } from 'vue';
import { iconBell, iconCheckDouble } from '@orvain/icons';
import { enDataNotifications, nfUnread, type NfState, type NotificationsStore } from '@orvain/utils';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** The header count: a soft “3 new” badge that rolls (brand while something is unread, neutral “All read” at zero), or the same count on the bell. Internal to the notifications blocks. */
const props = defineProps<{ state: NfState; store: NotificationsStore; title: string; subtitle?: string | undefined; bell: boolean; badge: boolean; sub: boolean; loading?: boolean }>();
const t = useMessages(enDataNotifications);
const n = computed(() => nfUnread(props.state));
</script>

<template>
  <div :class="styles.hd">
    <span v-if="props.bell" :class="styles.bellW" aria-hidden="true">
      <IconTile appearance="soft" intent="neutral" :size="36" :icon="iconBell" />
      <Badge v-if="props.badge && !props.loading" type="numberOnly" :intent="n ? 'brand' : 'neutral'" appearance="soft" size="2xs" pill :class="[styles.bdg, !n && styles.bdgZero]"><RollText look="digits" :class="listRollClass" :value="String(n)" /></Badge>
    </span>
    <div :class="styles.hdText">
      <span :class="styles.ttl">
        <Text as="h3" :size="18" weight="bold" tone="primary" :leading="1.3" :class="styles.hdTitle">{{ props.title }}</Text>
        <Badge v-if="!props.badge && !props.loading" appearance="soft" :intent="n ? 'brand' : 'neutral'" size="xs" pill>
          <RollText v-if="n" look="digits" :class="listRollClass" :value="t('data.notifications.newCount', { count: n })" /><template v-else>{{ t('data.notifications.allRead') }}</template>
        </Badge>
      </span>
      <Text v-if="props.sub && props.subtitle" :size="14" tone="muted" :leading="1.45" :class="styles.hdSub">{{ props.subtitle }}</Text>
    </div>
    <div :class="styles.hdEnd">
      <FlatButton variant="tertiary" intent="neutral" size="xs" pill :right-icon="false" :class="styles.dis" data-markall="" :aria-disabled="!n" @click="n && props.store.markAll()"><template #swapLeftIcon><IconBase :icon="iconCheckDouble" :size="14" :stroke-width="1.6" /></template>{{ t('data.notifications.markAllRead') }}</FlatButton>
    </div>
  </div>
</template>
