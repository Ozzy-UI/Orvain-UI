<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { enDataActivityFeed, enDataLists, feedPlain, formatAbsoluteTime } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import FeedRow from '../../../FeedRow/FeedRow.vue';
import IconBase from '../../../Icon/IconBase.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import type { IconTileIntent } from '../../../IconTile/IconTile.vue';
import type { ListTone } from '../../lists/ListParts/types';
import FeedActionButtons from './FeedActionButtons.vue';
import FeedFace from './FeedFace.vue';
import FeedSentence from './FeedSentence.vue';
import { relativeTime } from './relativeTime';
import type { FeedEventData } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

/** The lead square: a soft IconTile whose glyph carries the tone (no solid or black squares). */
const LEAD_INTENT: Record<ListTone, IconTileIntent> = { ink: 'neutral', grey: 'neutral', brand: 'brand', success: 'success', danger: 'error' };

/**
 * One event of the activity feed on the shared Feed Row: a face or an icon square, one sentence,
 * the time with an unread dot, and a pill of quiet actions (Open in the channel,
 * Copy link) in a column of its own at the row's end on hover or focus (on a narrow card, on its own line under the text), so it never covers the time or the text. In a stack the lead is one size (28) for faces and icons alike. Reading it (focus or click)
 * settles the dot. Keys: Enter opens the channel (or copies the link), U marks
 * it unread, the right arrow steps into the actions and Escape back.
 */
const props = withDefaults(
  defineProps<{
    event: FeedEventData;
    unread: boolean;
    now: Date;
    /** Inside a stack: a smaller lead, the actions take the time's slot. */
    compact?: boolean;
    /** Arrived just now: it eases in. */
    arriving?: boolean;
    /** One tab stop each; -1 while the row is not reachable (a closed stack). */
    tabIndex?: number;
    /** The copy button shows its check. */
    copied: boolean;
  }>(),
  { compact: false, arriving: false, tabIndex: 0 },
);
const emit = defineEmits<{ read: [id: string]; unread: [id: string]; openChannel: [event: FeedEventData]; copy: [event: FeedEventData] }>();
const t = useMessages(enDataActivityFeed, enDataLists);

const relative = computed(() => relativeTime(t, props.event.at, props.now));
const absolute = computed(() => formatAbsoluteTime(props.event.at));
const label = computed(() => [props.unread ? t('data.activityFeed.unreadPrefix') : '', `${feedPlain(props.event.sentence)}.`, absolute.value].filter(Boolean).join(' '));

function onKeyDown(e: KeyboardEvent) {
  const row = e.currentTarget as HTMLElement;
  if (e.target === row) {
    if (e.key === 'ArrowRight') {
      const first = row.querySelector<HTMLElement>('[data-act]');
      if (first) {
        e.preventDefault();
        first.focus();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (props.event.channel) emit('openChannel', props.event);
      else emit('copy', props.event);
    } else if (e.key.toLowerCase() === 'u') {
      e.preventDefault();
      emit('unread', props.event.id);
    }
  } else if (e.key === 'Escape' || e.key === 'ArrowLeft') {
    e.preventDefault();
    row.focus();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
  }
}
</script>

<template>
  <FeedRow
    :class="clsx(styles.evRow, props.arriving && styles.arrive)"
    :tabindex="props.tabIndex"
    data-nav=""
    :data-id="props.event.id"
    :aria-label="label"
    aria-keyshortcuts="u"
    :look="props.compact ? 'nested' : 'plain'"
    :compact="props.compact"
    :unread="props.unread"
    :face="props.compact ? undefined : props.event.lead.face"
    :time="relative"
    :time-date-time="props.event.at.toISOString()"
    :time-full="absolute"
    actions-at="side"
    :actions-label="t('data.activityFeed.actions')"
    @focus="(e: FocusEvent) => e.target === e.currentTarget && emit('read', props.event.id)"
    @click="emit('read', props.event.id)"
    @keydown="onKeyDown"
  >
    <template v-if="props.compact && props.event.lead.face" #lead>
      <FeedFace :src="props.event.lead.face" :size="28" />
    </template>
    <template v-else-if="!props.event.lead.face && props.event.lead.icon" #lead>
      <IconTile appearance="soft" :intent="LEAD_INTENT[props.event.lead.tone ?? 'ink']" :size="props.compact ? 28 : 36" aria-hidden="true"><IconBase :icon="props.event.lead.icon" :size="props.compact ? 15 : 18" /></IconTile>
    </template>
    <template #sentence><FeedSentence :segs="props.event.sentence" /></template>
    <template v-if="props.event.line" #line><FeedSentence :segs="props.event.line" /></template>
    <template #actions>
      <FeedActionButtons :event="props.event" :copied="props.copied" @open-channel="(ev) => emit('openChannel', ev)" @copy="(ev) => emit('copy', ev)" />
    </template>
  </FeedRow>
</template>
