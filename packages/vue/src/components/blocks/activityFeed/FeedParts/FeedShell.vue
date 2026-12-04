<script setup lang="ts">
import { iconCheckDouble } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import ListToast from '../../lists/ListParts/ListToast.vue';
import { RollText } from '../../../RollText';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** The white card of the activity feed blocks: header (title, line, unread pill, Mark all read), the feed, the toast. Internal. */
const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    /** Shows the rolling "n new" pill and Mark all read when set. */
    unreadCount?: number;
    /** Shows Mark all read next to the pill. */
    markAll?: boolean;
    /** The ink toast at the foot of the card. */
    toast?: string | null;
    /** The screen-reader line. */
    announcement?: string;
    /** The widest the card grows. */
    maxWidth?: number;
  }>(),
  { subtitle: undefined, unreadCount: undefined, markAll: false, toast: null, announcement: '', maxWidth: 660 },
);
const emit = defineEmits<{ markAllRead: []; toastDone: [] }>();
defineSlots<{ default(): unknown }>();
const t = useMessages(enDataActivityFeed);
</script>

<template>
  <section :class="parts.root" :style="{ '--lists-width': `${props.maxWidth}px` }">
    <div :class="parts.card">
      <div :class="parts.hd">
        <span :class="parts.hdText">
          <h3 :class="parts.hdTitle">{{ props.title }}</h3>
          <p v-if="props.subtitle" :class="parts.hdLine">{{ props.subtitle }}</p>
        </span>
        <span v-if="props.unreadCount != null" :class="parts.headEnd">
          <Badge type="withDot" appearance="soft" :intent="props.unreadCount > 0 ? 'brand' : 'neutral'" size="xs" pill>
            <RollText look="digits" :class="parts.roll" :value="props.unreadCount > 0 ? t('data.activityFeed.newCount', { count: props.unreadCount }) : t('data.activityFeed.allRead')" />
          </Badge>
          <FlatButton v-if="props.markAll" variant="tertiary" intent="neutral" size="xs" pill :disabled="props.unreadCount === 0" :right-icon="false" @click="emit('markAllRead')">
            <template #swapLeftIcon><IconBase :icon="iconCheckDouble" :size="15" /></template>
            {{ t('data.activityFeed.markAllRead') }}
          </FlatButton>
        </span>
      </div>
      <slot />
      <ListToast v-if="props.toast" :message="props.toast" @done="emit('toastDone')" />
      <VisuallyHidden as="span" live>{{ props.announcement }}</VisuallyHidden>
    </div>
  </section>
</template>
