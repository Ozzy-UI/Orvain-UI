<script setup lang="ts">
import { iconCheckDouble } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import FeedEmpty from './FeedEmpty.vue';
import type { FeedBlockState } from './types';
import FeedToast from './FeedToast.vue';
import Skeleton from '../../../Skeleton/Skeleton.vue';
import { RollText } from '../../../RollText';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';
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
    /** `loading` (Skeleton rows), `empty`, `error` (with Try again, emits `retry`) replace the feed. Default `ready`. */
    state?: FeedBlockState;
  }>(),
  { subtitle: undefined, unreadCount: undefined, markAll: false, toast: null, announcement: '', state: 'ready' },
);
const emit = defineEmits<{ markAllRead: []; toastDone: []; retry: [] }>();
defineSlots<{ default(): unknown }>();
const t = useMessages(enDataActivityFeed);
</script>

<template>
  <section :class="[parts.root, styles.feedShell]">
    <div :class="[parts.card, styles.edge]">
      <div :class="[parts.hd, styles.feedHd]">
        <span :class="parts.hdText">
          <h3 :class="parts.hdTitle">{{ props.title }}</h3>
          <p v-if="props.subtitle" :class="parts.hdLine">{{ props.subtitle }}</p>
        </span>
        <span v-if="props.unreadCount != null && props.state === 'ready'" :class="parts.headEnd">
          <Badge appearance="soft" :intent="props.unreadCount > 0 ? 'brand' : 'neutral'" size="xs" pill>
            <RollText look="digits" :class="parts.roll" :value="props.unreadCount > 0 ? t('data.activityFeed.newCount', { count: props.unreadCount }) : t('data.activityFeed.allRead')" />
          </Badge>
          <FlatButton v-if="props.markAll" variant="tertiary" intent="neutral" size="xs" pill :soft-disabled="props.unreadCount === 0" :right-icon="false" @click="props.unreadCount !== 0 && emit('markAllRead')">
            <template #swapLeftIcon><IconBase :icon="iconCheckDouble" :size="15" /></template>
            {{ t('data.activityFeed.markAllRead') }}
          </FlatButton>
        </span>
        <span v-else-if="props.unreadCount != null && props.state === 'loading'" :class="parts.headEnd" aria-hidden="true">
          <Skeleton shape="rect" width="calc(var(--orvain-global-spacing-16) * 1px)" height="calc(var(--orvain-global-spacing-5) * 1px)" />
        </span>
      </div>
      <slot v-if="props.state === 'ready'" />
      <FeedEmpty v-else :state="props.state" @retry="emit('retry')" />
      <FeedToast v-if="props.toast" :message="props.toast" @done="emit('toastDone')" />
      <VisuallyHidden as="span" live>{{ props.announcement }}</VisuallyHidden>
    </div>
  </section>
</template>
