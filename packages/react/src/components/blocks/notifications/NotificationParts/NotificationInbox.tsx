/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-static-element-interactions -- keys bubble up from the focusable rows inside the feed and the card */
import { useId, useRef } from 'react';
import { clsx } from 'clsx';
import { iconAlarm, iconArrowUp, iconAt, iconInbox, iconMailOpen, iconUserAdd } from '@orvain/icons';
import { NF_TABS, enDataNotifications, nfFeedKey, nfFlip, nfFly, nfGroups, nfPool, nfTabCount, type NfEventType, type NfItem, type NfOptions, type NfVariant, motionMs } from '@orvain/utils';
import { AvatarGroup } from '../../../AvatarGroup';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { SegmentedControl } from '../../../SegmentedControl';
import { DayLabel } from '../../activityFeed/FeedParts/DayLabel';
import type { FeedBlockState } from '../../activityFeed/FeedParts/types';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useMessages } from '../../../../internal/useMessages';
import { ListZero } from '../../lists/ListParts/ListZero';
import { ListState } from '../../lists/ListParts/ListState';
import { NfHeader } from './NfHeader';
import { NfRow, type NfActs } from './NfRow';
import { NfToast } from './NfToast';
import { useSayText } from './nfSay';
import { useNotifications } from './useNotifications';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';
import { Fold } from '../../../Fold';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface NotificationInboxProps {
  variant: Exclude<NfVariant, 'needs'>;
  /** The notifications; `at` is when each happened. */
  items: readonly NfItem[];
  /** What "now" is. Defaults to the real clock. */
  now?: Date | undefined;
  /** What the Simulate button sends, one after another (the live look). */
  incoming?: NfOptions['incoming'];
  className?: string | undefined;
  /** The row that starts open (the open-in-place look). */
  defaultOpenId?: string | undefined;
  /** Shows the Simulate / Skip control under the block (stories and showcases). */
  controls?: boolean | undefined;
  /** `loading` (Skeleton rows), `empty` or `error` (with Try again) instead of the rows. Default `ready`. */
  state?: FeedBlockState | undefined;
  /** Try again was pressed in the error look. */
  onRetry?: (() => void) | undefined;
  /** What the person did: `open`, `read`, `unread`, `archive`, `snooze`, `unsnooze`, `markAll`, `react`, `follow`, `join`, `reply`. */
  onEvent?: ((type: NfEventType, id: string | null, value?: string) => void) | undefined;
}

const TAB_KEY = { all: 'tabAll', men: 'tabMentions', fol: 'tabFollowing', unread: 'tabUnread', inbox: 'tabInbox', later: 'tabLater' } as const;
const CFG: Record<Exclude<NfVariant, 'needs'>, { bell: boolean; badge: boolean; sub: boolean; rel: boolean }> = {
  tabbed: { bell: true, badge: false, sub: true, rel: false },
  live: { bell: true, badge: true, sub: true, rel: false },
  open: { bell: true, badge: false, sub: true, rel: false },
  sorted: { bell: false, badge: false, sub: false, rel: true },
  later: { bell: false, badge: false, sub: false, rel: true },
};

/**
 * The notifications inbox in five looks (tabbed: refined, live, open in place;
 * sorted: refined, later). The state and the rules live in the store
 * (`NotificationsStore` in @orvain/utils); this draws them. Internal to the
 * notifications blocks.
 */
export function NotificationInbox({ variant, items, now, incoming, onEvent, className, controls = false, defaultOpenId, state: block = 'ready', onRetry }: NotificationInboxProps) {
  const t = useMessages(enDataNotifications);
  const cfg = CFG[variant];
  const { store, state } = useNotifications(items, { variant, now, incoming, onEvent, openId: defaultOpenId });
  const uid = useId();
  const panelId = `${uid}-panel`;
  const tabId = (v: string) => `${uid}-tab-${v}`;
  const root = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const prev = useRef(new Map<string, number>());
  const say = useSayText(state);

  /* the sorted look moves rows when one is read: from where it was to where it is */
  useIsomorphicLayoutEffect(() => {
    if (feed.current && (variant === 'sorted' || variant === 'later')) prev.current = nfFlip(feed.current, prev.current);
  }, [state.items, state.linger, state.tab]);

  const rows = nfPool(state);
  const groups = nfGroups(state, rows).filter((g) => g.rows.length);
  const zero = {
    all: [iconInbox, 'zeroAllTitle', 'zeroAllHint'],
    men: [iconAt, 'zeroMentionsTitle', 'zeroMentionsHint'],
    fol: [iconUserAdd, 'zeroFollowingTitle', 'zeroFollowingHint'],
    unread: [iconMailOpen, 'zeroUnreadTitle', 'zeroUnreadHint'],
    inbox: [iconInbox, 'zeroInboxTitle', 'zeroInboxHint'],
    later: [iconAlarm, 'zeroLaterTitle', 'zeroLaterHint'],
  }[state.tab as 'all'] ?? [iconInbox, 'zeroAllTitle', 'zeroAllHint'];
  /* the tabbed looks always show a count; the sorted looks only when something is in the tab */
  const counted = (v: string) => block !== 'loading' && (cfg.bell || nfTabCount(state, v) > 0);
  const pend = state.pending;
  const faces = [...new Set(pend.map((r) => r.face).filter((f): f is string => !!f))].slice(-3);

  const actsFor = (r: NfItem): NfActs => (variant === 'open' ? 'expand' : variant === 'later' && r.snooze ? 'unsnooze-archive' : 'snooze-archive');
  const dayLabel = (k: string) => t(`data.notifications.${k === 'today' ? 'today' : k === 'yesterday' ? 'yesterday' : k === 'new' ? 'groupNew' : k === 'earlier' ? 'groupEarlier' : k === 'later' ? 'snoozeLater' : k === 'tomorrow' ? 'snoozeTomorrow' : 'snoozeWeek'}`);

  const focusAfter = (id: string) => {
    const host = feed.current;
    const row = host?.querySelector<HTMLElement>(`[data-nf-row][data-id="${CSS.escape(id)}"]`);
    if (!host || !row || !row.contains(document.activeElement)) return;
    const all = [...host.querySelectorAll<HTMLElement>('[data-nf-row]')].filter((r) => r.tabIndex >= 0);
    const i = all.indexOf(row);
    const next = all[i + 1] ?? all[i - 1];
    window.setTimeout(() => (next?.isConnected ? next.focus({ preventScroll: true }) : root.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()), motionMs(undefined, 'slow'));
  };

  return (
    <section ref={root} className={clsx(styles.root, className)} data-nf-root="" onKeyDown={(e) => {
      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target as HTMLElement).matches('input, textarea') && pend.length) {
        e.preventDefault();
        store.showNew();
      }
    }}>
      <div className={styles.card}>
        <NfHeader state={state} store={store} title={t('data.notifications.title')} subtitle={cfg.sub ? t('data.notifications.subtitle') : undefined} bell={cfg.bell} badge={cfg.badge} sub={cfg.sub} loading={block === 'loading'} />
        <div className={styles.tabs}>
          <SegmentedControl
            tabs
            fullWidth
            size="xs"
            aria-label={variant === 'later' ? t('data.notifications.inboxOrLater') : variant === 'sorted' ? t('data.notifications.sortLabel') : t('data.notifications.filterLabel')}
            items={NF_TABS[variant].map((v) => ({ value: v, label: t(`data.notifications.${TAB_KEY[v as keyof typeof TAB_KEY]}`), ...(counted(v) ? { count: nfTabCount(state, v) } : {}), id: tabId(v), panelId, dataset: { 'nf-tab': v } }))}
            value={state.tab}
            onValueChange={(v) => store.setTab(v)}
          />
        </div>
        <div role="tabpanel" id={panelId} aria-labelledby={tabId(state.tab)}>
          {block !== 'ready' ? (
            <ListState state={block} onRetry={onRetry} errorTitle={t('data.notifications.errorTitle')} errorText={t('data.notifications.errorHint')} name={t('data.notifications.title')} title={t(`data.notifications.${zero[1] as 'zeroAllTitle'}`)} hint={t(`data.notifications.${zero[2] as 'zeroAllHint'}`)} />
          ) : (
          <div
            ref={feed}
            key={state.tab}
            className={clsx(styles.feed, styles.swap)}
            role="region"
            aria-label={t('data.notifications.feedLabel')}
            onKeyDown={(e) => {
              const host = feed.current;
              if (!host) return;
              nfFeedKey(e, host, {
                open: (id) => (variant === 'open' ? store.toggleOpen(id, true) : store.open(id)),
                read: (id) => store.toggleRead(id),
                archive: (id) => {
                  focusAfter(id);
                  store.archive(id);
                },
                escape: (id) => {
                  if (variant === 'open' && state.openId === id) {
                    store.toggleOpen(id, false);
                    return true;
                  }
                  return false;
                },
              });
            }}
            onClickCapture={(e) => {
              const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
              const row = b?.closest<HTMLElement>('[data-nf-row]');
              if (!b || !row) return;
              if (variant === 'later' && b.dataset.act === 'unsnz') nfFly(root.current, row.dataset.id ?? '', 'inbox');
              if (b.dataset.act === 'arch') focusAfter(row.dataset.id ?? '');
            }}
          >
            {pend.length ? (
              <div className={styles.newpW}>
                <FlatButton variant="white" size="xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconArrowUp} size={14} />} className={styles.newp} data-newp="" aria-label={t('data.notifications.showNew', { count: pend.length })} aria-keyshortcuts="N" onClick={store.showNew}>
                  <AvatarGroup size={16} ring max={3} showMore={false} avatars={faces.map((f) => ({ id: f, variant: 'memoji' as const, src: f }))} aria-hidden />
                  {t('data.notifications.newPill', { count: pend.length })}
                </FlatButton>
              </div>
            ) : null}
            {!rows.length ? (
              <ListZero title={t(`data.notifications.${zero[1] as 'zeroAllTitle'}`)} hint={t(`data.notifications.${zero[2] as 'zeroAllHint'}`)} />
            ) : null}
            {groups.map((g) => (
              <div key={g.key} role="group" aria-label={dayLabel(g.key)}>
                <div className={styles.day}>
                  <DayLabel label={dayLabel(g.key)} />
                </div>
                <div className={clsx(styles.grp, g.key === 'new' && styles.grpNew)}>
                  {g.rows.map((r) => {
                    const shut = state.leaving.includes(r.id);
                    return (
                      <Fold key={r.id} open={!shut} fade className={styles.clp} data-w={r.id}>
                        <NfRow
                          store={store}
                          item={r}
                          variant={variant}
                          now={state.now}
                          rel={cfg.rel}
                          acts={actsFor(r)}
                          selected={state.selected === r.id}
                          open={state.openId === r.id}
                          tabIndex={shut ? -1 : 0}
                          fresh={state.fresh.includes(r.id)}
                        />
                      </Fold>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
        <NfToast state={state} store={store} />
        <VisuallyHidden as="span" live>
          {say}
        </VisuallyHidden>
      </div>
      {controls && variant === 'live' ? (
        <div className={styles.stageCtl}>
          <FlatButton variant="white" size="xs" pill leftIcon={false} rightIcon={false} onClick={store.arrive}>
            {t('data.notifications.simulate')}
          </FlatButton>
        </div>
      ) : null}
      {controls && variant === 'later' ? (
        <div className={styles.stageCtl}>
          <FlatButton variant="white" size="xs" pill leftIcon={false} rightIcon={false} onClick={store.skipClock}>
            {t('data.notifications.skipClock')}
          </FlatButton>
        </div>
      ) : null}
    </section>
  );
}
