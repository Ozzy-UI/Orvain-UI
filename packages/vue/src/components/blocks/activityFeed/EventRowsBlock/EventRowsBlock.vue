<script lang="ts">
import type { FeedBlockState, FeedDayData } from '../FeedParts/types';

export interface EventRowsBlockProps {
  /** The heading. Default "Activity". */
  title?: string;
  /** The line under it (the thread and its channel). */
  subtitle?: string;
  /** The events, grouped by day, newest first. */
  days: FeedDayData[];
  /** What "now" is for the relative times. Defaults to the real clock. */
  now?: Date;
  /** `loading` (Skeleton rows), `empty` or `error` (with Try again, emits `retry`) instead of the rows. Default `ready`. */
  state?: FeedBlockState;
}
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { enDataActivityFeed } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useNow } from '../../../../internal/useNow';
import FeedDay from '../FeedParts/FeedDay.vue';
import FeedEventRow from '../FeedParts/FeedEventRow.vue';
import FeedShell from '../FeedParts/FeedShell.vue';
import { feedKeys } from '../FeedParts/feedKeys';
import { useFeedState } from '../FeedParts/useFeedState';
import type { FeedEventData } from '../FeedParts/types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

/**
 * Event rows (Refined): what the system writes into a thread, as Inbox rows
 * with a time, a day and a voice. A face or an icon square, one sentence with
 * the actor and the objects in ink, the time with its full date in a tooltip,
 * a dot that settles once the row is read. Open in the channel and Copy link
 * ride a small pill over the corner on hover or focus; Copy link turns into a
 * check and an ink toast confirms. Keys: arrows, Page Up and Down, Home and End
 * move between rows, the right arrow steps into the actions, Enter opens the
 * channel, U marks a row unread.
 */
const props = withDefaults(defineProps<EventRowsBlockProps>(), { title: undefined, subtitle: undefined, now: undefined, state: 'ready' });
const emit = defineEmits<{
  retry: [];
  readChange: [id: string, read: boolean];
  markAllRead: [];
  openChannel: [event: FeedEventData];
  copyLink: [event: FeedEventData];
}>();
const t = useMessages(enDataActivityFeed);
const { now: clock } = useNow(() => props.now);
const all = computed(() => props.days.flatMap((d) => d.events));
const feed = useFeedState(() => all.value, {
  onReadChange: (id, read) => emit('readChange', id, read),
  onMarkAllRead: () => emit('markAllRead'),
  onOpenChannel: (e) => emit('openChannel', e),
  onCopyLink: (e) => emit('copyLink', e),
});
const listEl = ref<HTMLElement | null>(null);
const heading = computed(() => props.title ?? t('data.activityFeed.activity'));
</script>

<template>
  <FeedShell :title="heading" :subtitle="props.subtitle" :unread-count="feed.unreadCount.value" mark-all :toast="feed.toast.value" :announcement="feed.announcement.value" :state="props.state" @mark-all-read="feed.markAll(t('data.activityFeed.allMarkedRead'))" @toast-done="feed.closeToast()" @retry="emit('retry')">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- arrow keys bubble up from the focusable rows inside -->
    <div ref="listEl" :class="styles.list" role="region" :aria-label="heading" @keydown="feedKeys(listEl, $event)">
      <FeedDay v-for="d in props.days" :key="d.label" :label="d.label">
        <FeedEventRow
          v-for="e in d.events"
          :key="e.id"
          :event="e"
          :unread="feed.unread(e.id)"
          :now="clock"
          :copied="feed.copied.value === e.id"
          @read="feed.markRead"
          @unread="(id) => feed.markUnread(id, t('data.activityFeed.markedUnread'))"
          @open-channel="(ev) => feed.openChannel(ev, t('data.activityFeed.opening', { channel: ev.channel ?? '' }))"
          @copy="(ev) => feed.copy(ev, t('data.activityFeed.linkCopied'))"
        />
      </FeedDay>
    </div>
  </FeedShell>
</template>
