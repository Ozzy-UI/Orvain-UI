<script lang="ts">
import type { NfItem, NfVariant, NotificationsStore } from '@orvain/utils';

export type NfActs = 'snooze-archive' | 'archive' | 'unsnooze-archive' | 'expand' | 'none';

export interface NfRowProps {
  store: NotificationsStore;
  item: NfItem;
  variant: NfVariant;
  now: Date;
  /** Relative times only (the sorted inbox). */
  rel: boolean;
  acts: NfActs;
  selected: boolean;
  open?: boolean;
  tabIndex?: number;
  /** Arrived just now: fades and slides in. */
  fresh?: boolean;
  /** A row inside a stack: less padding. */
  compact?: boolean;
}
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { iconArchive, iconBook, iconCheck, iconChevronDown, iconClock, iconRocket, iconUndo } from '@orvain/icons';
import { enDataNotifications, feedPlain, formatAbsoluteTime } from '@orvain/utils';
import Badge from '../../../Badge/Badge.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import FeedSentence from '../../activityFeed/FeedParts/FeedSentence.vue';
import FeedRow from '../../../FeedRow/FeedRow.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import MediaTile from '../../../MediaTile/MediaTile.vue';
import FeedTip from '../../activityFeed/FeedParts/FeedTip.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import ReactionPill from '../../../ReactionPill/ReactionPill.vue';
import { REACTIONS } from '../../textareas/TaggingThreadBlock/reactions';
import NfFollow from './NfFollow.vue';
import NfPanel from './NfPanel.vue';
import NfSnooze from './NfSnooze.vue';
import NfTime from './NfTime.vue';
import { nfReactionLabel } from './nfBits';
import { useSnoozeText } from './nfSnoozeText';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** One notification on the shared Feed Row: the lead, a sentence, what it carries (quote, reactions, follow, file, join), the time and the dot as the control, and quiet actions in the gutter. Internal to the notifications blocks. */
const props = withDefaults(defineProps<NfRowProps>(), { open: false, tabIndex: 0, fresh: false, compact: false });
defineSlots<{ controls?(): unknown }>();
const t = useMessages(enDataNotifications);
const x = useSnoozeText();
const hold = ref(false);
const id = computed(() => `${props.store.getSnapshot().variant}-${props.item.id}`);
const inPlace = computed(() => props.variant === 'open');
const label = computed(() => [props.item.unread ? t('data.notifications.unreadPrefix') : '', feedPlain(props.item.sentence)].filter(Boolean).join(' '));
const markLabel = computed(() => (props.item.unread ? t('data.notifications.markRead') : t('data.notifications.markUnread')));
const fileOf = computed(() => (props.item.file ? { name: props.item.file.name, type: props.item.file.type, ...(props.item.file.meta ? { meta: props.item.file.meta } : {}) } : null));
const reactionAsset = (e: string) => REACTIONS.find((x) => x.id === e)!.asset;
const rxName = (e: string) => t(`data.notifications.${nfReactionLabel(e)}`);
const onClick = (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest('button, input, a, [data-xp]')) return;
  if (inPlace.value) props.store.toggleOpen(props.item.id, true);
  else props.store.open(props.item.id);
};
</script>

<template>
  <FeedRow
    :class="[styles.row, props.open && styles.rowOpen, props.fresh && styles.arrive]"
    role="article"
    :tabindex="props.tabIndex"
    :time-date-time="props.item.at.toISOString()"
    :time-full="formatAbsoluteTime(props.item.at)"
    data-nf-row=""
    :data-id="props.item.id"
    :aria-labelledby="`${id}-s`"
    :aria-describedby="`${id}-t`"
    :aria-label="label"
    aria-keyshortcuts="U H E"
    meta="corner"
    :unread="props.item.unread"
    :selected="props.selected"
    :compact="props.compact"
    :faces="props.item.duo"
    :face="props.item.face"
    :sentence-id="`${id}-s`"
    :line-clamp="(!!props.item.replied && inPlace) || (!props.item.replied && inPlace && !!props.item.quote)"
    :file="fileOf ?? undefined"
    :dot-label="markLabel"
    dot-shortcut="U"
    actions-at="gutter"
    :actions-pinned="hold"
    :actions-label="t('data.notifications.actions')"
    @click="onClick"
    @dot-click="props.store.toggleRead(props.item.id)"
    v-on="fileOf ? { fileClick: () => props.store.opening(props.item.id, fileOf!.name) } : {}"
  >
    <template v-if="!props.item.duo && !props.item.face" #lead>
      <IconTile appearance="soft" :intent="props.item.tile?.tone === 'green' ? 'success' : 'purple'" :size="36" aria-hidden="true"><IconBase :icon="props.item.tile?.icon === 'deploy' ? iconRocket : iconBook" :size="18" :stroke-width="1.6" /></IconTile>
    </template>
    <template #sentence><FeedSentence :segs="props.item.sentence" /></template>
    <template v-if="props.item.replied" #line>
      <span :class="styles.replied"><IconBase :icon="iconCheck" :size="14" :stroke-width="2" />{{ t('data.notifications.youReplied') }}</span> “{{ props.item.replied }}”
    </template>
    <template v-else-if="inPlace && props.item.quote" #line>“<span :class="styles.mn">{{ props.item.quote?.mention }}</span> {{ props.item.quote?.text }}”</template>
    <template v-else-if="props.item.line" #line><FeedSentence :segs="props.item.line ?? []" /></template>
    <template v-if="props.item.thumb" #media>
      <MediaTile framed :class="styles.thumb" role="img" :aria-label="t('data.notifications.postPhoto')">
        <template #media>
          <svg viewBox="0 0 44 44" aria-hidden="true">
              <rect width="44" height="44" fill="var(--orvain-color-brand-surface-tint)" />
              <circle cx="30" cy="14" r="5.5" fill="var(--orvain-color-surface-light)" />
              <path d="M0 33c6-8 12-12 17-12s9 5 13 8 8 3 14-3v18H0Z" fill="var(--orvain-color-brand-surface-tint-strong)" />
              <path d="M0 38c6-5 10-7 16-5s8 5 14 4 10-3 14-7v14H0Z" fill="var(--orvain-color-brand-surface-solid)" />
            </svg>
        </template>
      </MediaTile>
    </template>
    <template v-if="props.item.quote && !inPlace && !props.item.replied" #quote><span :class="styles.mn">{{ props.item.quote.mention }}</span> {{ props.item.quote.text }}</template>
    <template #time><NfTime :id="`${id}-t`" :at="props.item.at" :now="props.now" :rel="props.rel" /></template>
    <template v-if="props.acts !== 'none'" #actions>
      <FeedTip v-if="props.acts === 'expand'" :label="props.open ? t('data.notifications.closeLabel') : t('data.notifications.openLabel')" :shortcut="props.open ? 'Esc' : '↵'">
        <IconButton :size="28" shape="round" :icon="iconChevronDown" :class="styles.chev" data-act="xp" :tabindex="-1" :aria-expanded="props.open" :aria-controls="`${id}-xp`" :aria-label="props.open ? t('data.notifications.closeLabel') : t('data.notifications.openLabel')" @click="props.store.toggleOpen(props.item.id)" />
      </FeedTip>
      <NfSnooze v-if="props.acts === 'snooze-archive'" :store="props.store" :item="props.item" :now="props.now" @hold="(v: boolean) => (hold = v)" />
      <FeedTip v-if="props.acts === 'unsnooze-archive'" :label="t('data.notifications.backToInbox')">
        <IconButton :size="28" shape="round" :icon="iconUndo" data-act="unsnz" :tabindex="-1" :aria-label="t('data.notifications.unsnooze')" @click="props.store.unsnooze(props.item.id)" />
      </FeedTip>
      <FeedTip :label="t('data.notifications.archive')" shortcut="E">
        <IconButton :size="28" shape="round" :icon="iconArchive" data-act="arch" :tabindex="-1" :aria-label="t('data.notifications.archive')" @click="props.store.archive(props.item.id)" />
      </FeedTip>
    </template>
    <div v-if="props.item.reactions?.length" :class="styles.rxs" role="group" :aria-label="t('data.notifications.reactions')">
      <FeedTip v-for="r in props.item.reactions" :key="r.emoji" :label="r.me ? t('data.notifications.removeYours') : t('data.notifications.reactWith', { name: rxName(r.emoji).toLowerCase() })">
        <ReactionPill :size="24" :asset="reactionAsset(r.emoji)" :label="rxName(r.emoji)" :count="r.n" :pressed="!!r.me" data-act="rx" :tabindex="-1" :aria-label="t('data.notifications.reactionLabel', { name: rxName(r.emoji), count: r.n })" @click="props.store.react(props.item.id, r.emoji)" />
      </FeedTip>
    </div>
    <div v-if="props.item.follow && !inPlace" :class="styles.ctl"><NfFollow :store="props.store" :item="props.item" /></div>
    <div v-if="props.item.join" :class="styles.ctl">
      <span v-if="props.item.joined" :class="styles.res">
        <Badge :intent="props.item.joined === 'Accepted' ? 'success' : 'neutral'" appearance="soft" size="2xs" pill>{{ props.item.joined === 'Accepted' ? t('data.notifications.accepted') : t('data.notifications.declined') }}</Badge>
        <FlatButton variant="tertiary" intent="neutral" size="3xs" pill :right-icon="false" data-act="unjoin" :tabindex="-1" @click="props.store.answerJoin(props.item.id, null)"><template #swapLeftIcon><IconBase :icon="iconUndo" :size="15" /></template>{{ t('data.notifications.undo') }}</FlatButton>
      </span>
      <template v-else>
        <FlatButton variant="white" size="xs" pill :left-icon="false" :right-icon="false" data-act="decline" :tabindex="-1" @click="props.store.answerJoin(props.item.id, 'Declined')">{{ t('data.notifications.decline') }}</FlatButton>
        <FlatButton variant="primary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" data-act="accept" :tabindex="-1" @click="props.store.answerJoin(props.item.id, 'Accepted')">{{ t('data.notifications.accept') }}</FlatButton>
      </template>
    </div>
    <div v-if="props.item.snooze" :class="styles.ctl"><Badge type="leftIcon" intent="neutral" appearance="soft" size="xs" pill><template #leadingIcon><IconBase :icon="iconClock" :size="12" /></template>{{ x.back(props.item.snooze, props.now) }}</Badge></div>
    <div v-if="props.item.back" :class="styles.ctl"><Badge type="leftIcon" intent="brand" appearance="soft" size="xs" pill><template #leadingIcon><IconBase :icon="iconClock" :size="12" /></template>{{ t('data.notifications.backFromSnooze') }}</Badge></div>
    <slot name="controls" />
    <Fold v-if="inPlace" :id="`${id}-xp`" :open="props.open" :class="styles.xp" data-xp="">
      <div :class="styles.xpIn"><NfPanel :open="props.open" :store="props.store" :item="props.item" /></div>
    </Fold>
    <VisuallyHidden>{{ props.item.unread ? t('data.notifications.unreadPrefix') : '' }}</VisuallyHidden>
  </FeedRow>
</template>
