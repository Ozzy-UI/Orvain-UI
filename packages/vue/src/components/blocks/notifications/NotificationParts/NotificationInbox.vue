<script lang="ts">
import type { NfItem, NfOptions, NfVariant } from '@orvain/utils';
import type { FeedBlockState } from '../../activityFeed/FeedParts/types';

export interface NotificationInboxProps {
  variant: Exclude<NfVariant, 'needs'>;
  /** The notifications; `at` is when each happened. */
  items: readonly NfItem[];
  /** What "now" is. Defaults to the real clock. */
  now?: Date | undefined;
  /** What the Simulate button sends, one after another (the live look). */
  incoming?: NfOptions['incoming'];
  /** The row that starts open (the open-in-place look). */
  defaultOpenId?: string | undefined;
  /** Shows the Simulate / Skip control under the block (stories and showcases). */
  controls?: boolean | undefined;
  /** `loading` (Skeleton rows), `empty` or `error` (with Try again, emits `retry`) instead of the rows. Default `ready`. */
  state?: FeedBlockState;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { iconAlarm, iconArrowUp, iconAt, iconInbox, iconMailOpen, iconUserAdd } from '@orvain/icons';
import { NF_TABS, enDataNotifications, nfFeedKey, nfFlip, nfFly, nfGroups, nfPool, nfTabCount, type NfEventType, motionMs } from '@orvain/utils';
import AvatarGroup from '../../../AvatarGroup/AvatarGroup.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import { useMessages } from '../../../../internal/useMessages';
import DayLabel from '../../activityFeed/FeedParts/DayLabel.vue';
import ListState from '../../lists/ListParts/ListState.vue';
import ListZero from '../../lists/ListParts/ListZero.vue';
import NfHeader from './NfHeader.vue';
import NfRow, { type NfActs } from './NfRow.vue';
import NfToast from './NfToast.vue';
import { useSayText } from './nfSay';
import { useNotifications } from './useNotifications';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

/**
 * The notifications inbox in five looks (tabbed: refined, live, open in place;
 * sorted: refined, later). The state and the rules live in the store
 * (`NotificationsStore` in @orvain/utils); this draws them. Internal to the
 * notifications blocks.
 */
const props = withDefaults(defineProps<NotificationInboxProps>(), { now: undefined, incoming: undefined, controls: false, defaultOpenId: undefined, state: 'ready' });
const emit = defineEmits<{
  retry: [];
  /** What the person did: `open`, `read`, `unread`, `archive`, `snooze`, `unsnooze`, `markAll`, `react`, `follow`, `join`, `reply`, `handle`. */
  event: [type: NfEventType, id: string | null, value?: string];
}>();
const t = useMessages(enDataNotifications);
const CFG = {
  tabbed: { bell: true, badge: false, sub: true, rel: false },
  live: { bell: true, badge: true, sub: true, rel: false },
  open: { bell: true, badge: false, sub: true, rel: false },
  sorted: { bell: false, badge: false, sub: false, rel: true },
  later: { bell: false, badge: false, sub: false, rel: true },
} as const;
const TAB_KEY = { all: 'tabAll', men: 'tabMentions', fol: 'tabFollowing', unread: 'tabUnread', inbox: 'tabInbox', later: 'tabLater' } as const;
const cfg = CFG[props.variant];
const { store, state } = useNotifications(props.items, { variant: props.variant, now: props.now, incoming: props.incoming, openId: props.defaultOpenId, onEvent: (type, id, value) => emit('event', type, id, value) });
const uid = useId();
const panelId = `${uid}-panel`;
const tabId = (v: string) => `${uid}-tab-${v}`;
const root = ref<HTMLElement | null>(null);
const feed = ref<HTMLElement | null>(null);
const say = useSayText(state);
let prev = new Map<string, number>();

/* the sorted look moves rows when one is read: from where it was to where it is */
const flips = props.variant === 'sorted' || props.variant === 'later';
onMounted(() => {
  if (flips && feed.value) prev = nfFlip(feed.value, prev);
});
watch(
  () => [state.value.items, state.value.linger, state.value.tab],
  () => {
    if (flips && feed.value) prev = nfFlip(feed.value, prev);
  },
  { flush: 'post' },
);

const rows = computed(() => nfPool(state.value));
const groups = computed(() => nfGroups(state.value, rows.value).filter((g) => g.rows.length));
const ZERO = {
  all: [iconInbox, 'zeroAllTitle', 'zeroAllHint'],
  men: [iconAt, 'zeroMentionsTitle', 'zeroMentionsHint'],
  fol: [iconUserAdd, 'zeroFollowingTitle', 'zeroFollowingHint'],
  unread: [iconMailOpen, 'zeroUnreadTitle', 'zeroUnreadHint'],
  inbox: [iconInbox, 'zeroInboxTitle', 'zeroInboxHint'],
  later: [iconAlarm, 'zeroLaterTitle', 'zeroLaterHint'],
} as const;
const zero = computed(() => ZERO[state.value.tab as keyof typeof ZERO] ?? ZERO.all);
const pend = computed(() => state.value.pending);
const faces = computed(() => [...new Set(pend.value.map((r) => r.face).filter((f): f is string => !!f))].slice(-3));
const tabItems = computed(() => NF_TABS[props.variant].map((v) => ({ value: v, label: t(`data.notifications.${TAB_KEY[v as keyof typeof TAB_KEY]}`), ...(props.state !== 'loading' && (cfg.bell || nfTabCount(state.value, v) > 0) ? { count: nfTabCount(state.value, v) } : {}), id: tabId(v), panelId, dataset: { 'nf-tab': v } })));
const tabsLabel = computed(() => (props.variant === 'later' ? t('data.notifications.inboxOrLater') : props.variant === 'sorted' ? t('data.notifications.sortLabel') : t('data.notifications.filterLabel')));
const actsFor = (r: NfItemLike): NfActs => (props.variant === 'open' ? 'expand' : props.variant === 'later' && r.snooze ? 'unsnooze-archive' : 'snooze-archive');
type NfItemLike = { snooze?: string | null | undefined };
const dayLabel = (k: string) => t(`data.notifications.${k === 'today' ? 'today' : k === 'yesterday' ? 'yesterday' : k === 'new' ? 'groupNew' : k === 'earlier' ? 'groupEarlier' : k === 'later' ? 'snoozeLater' : k === 'tomorrow' ? 'snoozeTomorrow' : 'snoozeWeek'}`);

const focusAfter = (id: string) => {
  const host = feed.value;
  const row = host?.querySelector<HTMLElement>(`[data-nf-row][data-id="${CSS.escape(id)}"]`);
  if (!host || !row || !row.contains(document.activeElement)) return;
  const all = [...host.querySelectorAll<HTMLElement>('[data-nf-row]')].filter((r) => r.tabIndex >= 0);
  const i = all.indexOf(row);
  const next = all[i + 1] ?? all[i - 1];
  timer = window.setTimeout(() => (next?.isConnected ? next.focus({ preventScroll: true }) : root.value?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()), motionMs(undefined, 'slow'));
};
let timer = 0;
onBeforeUnmount(() => clearTimeout(timer));

const onCardKey = (e: KeyboardEvent) => {
  if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target as HTMLElement).matches('input, textarea') && pend.value.length) {
    e.preventDefault();
    store.showNew();
  }
};
const onFeedKey = (e: KeyboardEvent) => {
  const host = feed.value;
  if (!host) return;
  nfFeedKey(e, host, {
    open: (id) => (props.variant === 'open' ? store.toggleOpen(id, true) : store.open(id)),
    read: (id) => store.toggleRead(id),
    archive: (id) => {
      focusAfter(id);
      store.archive(id);
    },
    escape: (id) => {
      if (props.variant === 'open' && state.value.openId === id) {
        store.toggleOpen(id, false);
        return true;
      }
      return false;
    },
  });
};
const onFeedClickCapture = (e: MouseEvent) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
  const row = b?.closest<HTMLElement>('[data-nf-row]');
  if (!b || !row) return;
  if (props.variant === 'later' && b.dataset.act === 'unsnz') nfFly(root.value, row.dataset.id ?? '', 'inbox');
  if (b.dataset.act === 'arch') focusAfter(row.dataset.id ?? '');
};
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the N key reaches the card from anything inside it -->
  <section ref="root" :class="styles.root" data-nf-root="" @keydown="onCardKey">
    <div :class="styles.card">
      <NfHeader :state="state" :store="store" :title="t('data.notifications.title')" :subtitle="cfg.sub ? t('data.notifications.subtitle') : undefined" :bell="cfg.bell" :badge="cfg.badge" :sub="cfg.sub" :loading="props.state === 'loading'" />
      <div :class="styles.tabs">
        <SegmentedControl tabs full-width size="xs" :aria-label="tabsLabel" :items="tabItems" :model-value="state.tab" @update:model-value="(v: string) => store.setTab(v)" />
      </div>
      <div :id="panelId" role="tabpanel" :aria-labelledby="tabId(state.tab)">
        <ListState v-if="props.state !== 'ready'" :state="props.state" :name="t('data.notifications.title')" :error-title="t('data.notifications.errorTitle')" :error-text="t('data.notifications.errorHint')" :title="t(`data.notifications.${zero[1]}`)" :hint="t(`data.notifications.${zero[2]}`)" @retry="emit('retry')" />
        <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- keys bubble up from the focusable rows inside the feed -->
        <div v-else :key="state.tab" ref="feed" :class="[styles.feed, styles.swap]" role="region" :aria-label="t('data.notifications.feedLabel')" @keydown="onFeedKey" @click.capture="onFeedClickCapture">
          <div v-if="pend.length" :class="styles.newpW">
            <FlatButton variant="white" size="xs" pill :right-icon="false" :class="styles.newp" data-newp="" :aria-label="t('data.notifications.showNew', { count: pend.length })" aria-keyshortcuts="N" @click="store.showNew()">
              <template #swapLeftIcon><IconBase :icon="iconArrowUp" :size="14" /></template>
              <AvatarGroup :size="16" ring :max="3" :show-more="false" :avatars="faces.map((f) => ({ id: f, variant: 'memoji' as const, src: f }))" aria-hidden="true" />
              {{ t('data.notifications.newPill', { count: pend.length }) }}
            </FlatButton>
          </div>
          <ListZero v-if="!rows.length" :title="t(`data.notifications.${zero[1]}`)" :hint="t(`data.notifications.${zero[2]}`)" />
          <div v-for="g in groups" :key="g.key" role="group" :aria-label="dayLabel(g.key)">
            <div :class="styles.day"><DayLabel :label="dayLabel(g.key)" /></div>
            <div :class="[styles.grp, g.key === 'new' && styles.grpNew]">
              <Fold v-for="r in g.rows" :key="r.id" :open="!state.leaving.includes(r.id)" fade :class="styles.clp" :data-w="r.id">
                <NfRow :store="store" :item="r" :variant="props.variant" :now="state.now" :rel="cfg.rel" :acts="actsFor(r)" :selected="state.selected === r.id" :open="state.openId === r.id" :tab-index="state.leaving.includes(r.id) ? -1 : 0" :fresh="state.fresh.includes(r.id)" />
              </Fold>
            </div>
          </div>
        </div>
      </div>
      <NfToast :state="state" :store="store" />
      <VisuallyHidden as="span" live>{{ say }}</VisuallyHidden>
    </div>
    <div v-if="props.controls && props.variant === 'live'" :class="styles.stageCtl">
      <FlatButton variant="white" size="xs" pill :left-icon="false" :right-icon="false" @click="store.arrive()">{{ t('data.notifications.simulate') }}</FlatButton>
    </div>
    <div v-if="props.controls && props.variant === 'later'" :class="styles.stageCtl">
      <FlatButton variant="white" size="xs" pill :left-icon="false" :right-icon="false" @click="store.skipClock()">{{ t('data.notifications.skipClock') }}</FlatButton>
    </div>
  </section>
</template>
