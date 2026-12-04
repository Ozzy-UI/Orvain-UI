<script setup lang="ts">
import { computed } from 'vue';
import { enDataLists, enDataNotifications, feedClock, formatAbsoluteTime, nfMinutes, nfSameDay, timeAgo } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ListTip from '../../lists/ListParts/ListTip.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** The time of a row: relative today (or always, in `rel`), the clock on earlier days; the full date in a tooltip. Internal to the notifications blocks. */
const props = defineProps<{ at: Date; now: Date; rel: boolean; id?: string }>();
const t = useMessages(enDataLists, enDataNotifications);
const text = computed(() => {
  const { at, now, rel } = props;
  if (!rel && !nfSameDay(at, now)) return feedClock(at);
  if (rel && !nfSameDay(at, now) && nfMinutes(at, now) < 2880) return t('data.lists.timeYesterday');
  if (nfMinutes(at, now) < 1) return t('data.notifications.timeNow');
  const a = timeAgo(at, now);
  return a.unit === 'yesterday' ? t('data.lists.timeYesterday') : t(a.unit === 'minutes' ? 'data.lists.timeMinutes' : a.unit === 'hours' ? 'data.lists.timeHours' : 'data.lists.timeDays', { count: a.count });
});
const abs = computed(() => formatAbsoluteTime(props.at));
</script>

<template>
  <ListTip :label="abs">
    <time :id="props.id" :datetime="props.at.toISOString()">
      <span aria-hidden="true">{{ text }}</span>
      <VisuallyHidden>{{ abs }}</VisuallyHidden>
    </time>
  </ListTip>
</template>
