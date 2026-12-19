import { useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconArchive, iconBook, iconCheck, iconChevronDown, iconClock, iconRocket, iconUndo } from '@orvain/icons';
import { enDataNotifications, feedPlain, formatAbsoluteTime, type NfItem, type NotificationsStore, type NfVariant } from '@orvain/utils';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { FeedSentence } from '../../activityFeed/FeedParts/FeedSentence';
import { FeedRow } from '../../../FeedRow';
import { IconTile } from '../../../IconTile';
import { MediaTile } from '../../../MediaTile';
import { FeedTip } from '../../activityFeed/FeedParts/FeedTip';
import { ReactionPill } from '../../../ReactionPill';
import { REACTIONS } from '../../textareas/TaggingThreadBlock/reactions';
import { NfFollow } from './NfFollow';
import { NfPanel } from './NfPanel';
import { NfSnooze } from './NfSnooze';
import { NfTime } from './NfTime';
import { nfReactionLabel } from './nfBits';
import { useSnoozeText } from './nfSnoozeText';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';
import { Fold } from '../../../Fold';
import { VisuallyHidden } from '../../../VisuallyHidden';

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
  /** A ready-made control row under the text (the "Needs you" buttons). */
  controls?: ReactNode;
  /** No actions at all and the row sits in a stack. */
  tabIndex?: number;
  /** Arrived just now: fades and slides in. */
  fresh?: boolean;
  /** A row inside a stack: less padding. */
  compact?: boolean;
}

const tileIcon = (item: NfItem) => <IconBase icon={item.tile?.icon === 'deploy' ? iconRocket : iconBook} size={18} strokeWidth={1.6} />;

/** One notification on the shared Feed Row: the lead, a sentence, what it carries (quote, reactions, follow, file, join), the time and the dot as the control, and quiet actions in the gutter. Internal to the notifications blocks. */
export function NfRow({ store, item, variant, now, rel, acts, selected, open = false, controls, tabIndex = 0, fresh = false, compact = false }: NfRowProps) {
  const t = useMessages(enDataNotifications);
  const x = useSnoozeText();
  const [hold, setHold] = useState(false);
  const id = `${store.getSnapshot().variant}-${item.id}`;
  const inPlace = variant === 'open';
  const label = [item.unread ? t('data.notifications.unreadPrefix') : '', feedPlain(item.sentence)].filter(Boolean).join(' ');
  const markLabel = item.unread ? t('data.notifications.markRead') : t('data.notifications.markUnread');
  const quote = item.quote;

  const line = item.replied ? (
    <>
      <span className={styles.replied}>
        <IconBase icon={iconCheck} size={14} strokeWidth={2} />
        {t('data.notifications.youReplied')}
      </span>{' '}
      “{item.replied}”
    </>
  ) : inPlace && quote ? (
    <>
      “<span className={styles.mn}>{quote.mention}</span> {quote.text}”
    </>
  ) : item.line ? (
    <FeedSentence segs={item.line} />
  ) : undefined;

  return (
    <FeedRow
      className={clsx(styles.row, open && styles.rowOpen, fresh && styles.arrive)}
      role="article"
      tabIndex={tabIndex}
      data-nf-row=""
      data-id={item.id}
      aria-labelledby={`${id}-s`}
      aria-describedby={`${id}-t`}
      aria-label={label}
      aria-keyshortcuts="U H E"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, input, a, [data-xp]')) return;
        if (inPlace) store.toggleOpen(item.id, true);
        else store.open(item.id);
      }}
      meta="corner"
      unread={item.unread}
      selected={selected}
      compact={compact}
      faces={item.duo}
      face={item.face}
      lead={item.duo || item.face ? undefined : <IconTile appearance="soft" intent={item.tile?.tone === 'green' ? 'success' : 'purple'} size={36} aria-hidden="true">{tileIcon(item)}</IconTile>}
      sentenceId={`${id}-s`}
      sentence={<FeedSentence segs={item.sentence} />}
      line={line}
      lineClamp={(!!item.replied && inPlace) || (!item.replied && inPlace && !!quote)}
      media={
        item.thumb ? <MediaTile framed className={styles.thumb} role="img" aria-label={t('data.notifications.postPhoto')} media={<svg viewBox="0 0 44 44" aria-hidden="true">
              <rect width="44" height="44" fill="var(--orvain-color-brand-surface-tint)" />
              <circle cx="30" cy="14" r="5.5" fill="var(--orvain-color-surface-light)" />
              <path d="M0 33c6-8 12-12 17-12s9 5 13 8 8 3 14-3v18H0Z" fill="var(--orvain-color-brand-surface-tint-strong)" />
              <path d="M0 38c6-5 10-7 16-5s8 5 14 4 10-3 14-7v14H0Z" fill="var(--orvain-color-brand-surface-solid)" />
            </svg>} /> : undefined
      }
      quote={
        quote && !inPlace && !item.replied ? (
          <>
            <span className={styles.mn}>{quote.mention}</span> {quote.text}
          </>
        ) : undefined
      }
      file={item.file}
      onFileClick={item.file ? () => store.opening(item.id, item.file!.name) : undefined}
      time={<NfTime at={item.at} now={now} rel={rel} id={`${id}-t`} />}
      timeDateTime={item.at.toISOString()}
      timeFull={formatAbsoluteTime(item.at)}
      dotLabel={markLabel}
      dotShortcut="U"
      onDotClick={() => store.toggleRead(item.id)}
      actionsAt="gutter"
      actionsPinned={hold}
      actionsLabel={t('data.notifications.actions')}
      actions={
        acts !== 'none' ? (
          <>
            {acts === 'expand' ? (
              <FeedTip label={open ? t('data.notifications.closeLabel') : t('data.notifications.openLabel')} shortcut={open ? 'Esc' : '↵'}>
                <IconButton size={28} shape="round" icon={iconChevronDown} className={styles.chev} data-act="xp" tabIndex={-1} aria-expanded={open} aria-controls={`${id}-xp`} aria-label={open ? t('data.notifications.closeLabel') : t('data.notifications.openLabel')} onClick={() => store.toggleOpen(item.id)} />
              </FeedTip>
            ) : null}
            {acts === 'snooze-archive' ? <NfSnooze store={store} item={item} now={now} onHold={setHold} /> : null}
            {acts === 'unsnooze-archive' ? (
              <FeedTip label={t('data.notifications.backToInbox')}>
                <IconButton size={28} shape="round" icon={iconUndo} data-act="unsnz" tabIndex={-1} aria-label={t('data.notifications.unsnooze')} onClick={() => store.unsnooze(item.id)} />
              </FeedTip>
            ) : null}
            <FeedTip label={t('data.notifications.archive')} shortcut="E">
              <IconButton size={28} shape="round" icon={iconArchive} data-act="arch" tabIndex={-1} aria-label={t('data.notifications.archive')} onClick={() => store.archive(item.id)} />
            </FeedTip>
          </>
        ) : undefined
      }
    >
      {item.reactions?.length ? (
        <div className={styles.rxs} role="group" aria-label={t('data.notifications.reactions')}>
          {item.reactions.map((r) => {
            const name = t(`data.notifications.${nfReactionLabel(r.emoji)}`);
            return (
              <FeedTip key={r.emoji} label={r.me ? t('data.notifications.removeYours') : t('data.notifications.reactWith', { name: name.toLowerCase() })}>
                <ReactionPill size={24} asset={REACTIONS.find((x) => x.id === r.emoji)!.asset} label={name} count={r.n} pressed={!!r.me} data-act="rx" tabIndex={-1} aria-label={t('data.notifications.reactionLabel', { name, count: r.n })} onClick={() => store.react(item.id, r.emoji)} />
              </FeedTip>
            );
          })}
        </div>
      ) : null}
      {item.follow && !inPlace ? (
        <div className={styles.ctl}>
          <NfFollow store={store} item={item} />
        </div>
      ) : null}
      {item.join ? (
        <div className={styles.ctl}>
          {item.joined ? (
            <span className={styles.res}>
              <Badge intent={item.joined === 'Accepted' ? 'success' : 'neutral'} appearance="soft" size="2xs" pill>
                {item.joined === 'Accepted' ? t('data.notifications.accepted') : t('data.notifications.declined')}
              </Badge>
              <FlatButton variant="tertiary" intent="neutral" size="3xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconUndo} size={15} />} data-act="unjoin" tabIndex={-1} onClick={() => store.answerJoin(item.id, null)}>
                {t('data.notifications.undo')}
              </FlatButton>
            </span>
          ) : (
            <>
              <FlatButton variant="white" size="xs" pill leftIcon={false} rightIcon={false} data-act="decline" tabIndex={-1} onClick={() => store.answerJoin(item.id, 'Declined')}>
                {t('data.notifications.decline')}
              </FlatButton>
              <FlatButton variant="primary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} data-act="accept" tabIndex={-1} onClick={() => store.answerJoin(item.id, 'Accepted')}>
                {t('data.notifications.accept')}
              </FlatButton>
            </>
          )}
        </div>
      ) : null}
      {item.snooze ? (
        <div className={styles.ctl}>
          <Badge type="leftIcon" leadingIcon={<IconBase icon={iconClock} size={12} />} intent="neutral" appearance="soft" size="xs" pill>
            {x.back(item.snooze, now)}
          </Badge>
        </div>
      ) : null}
      {item.back ? (
        <div className={styles.ctl}>
          <Badge type="leftIcon" leadingIcon={<IconBase icon={iconClock} size={12} />} intent="brand" appearance="soft" size="xs" pill>
            {t('data.notifications.backFromSnooze')}
          </Badge>
        </div>
      ) : null}
      {controls}
      {inPlace ? (
        <Fold open={open} id={`${id}-xp`} className={styles.xp} data-xp="">
          <div className={styles.xpIn}>
            <NfPanel open={open} store={store} item={item} />
          </div>
        </Fold>
      ) : null}
      <VisuallyHidden>{item.unread ? t('data.notifications.unreadPrefix') : ''}</VisuallyHidden>
    </FeedRow>
  );
}
