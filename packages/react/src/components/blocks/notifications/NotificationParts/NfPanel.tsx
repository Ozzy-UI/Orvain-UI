import { useState } from 'react';
import { clsx } from 'clsx';
import { iconArrowUpRight, iconCheck, iconDownload, iconMessage, iconSend } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import { ChatMessage } from '../../../ChatMessage';
import { Input } from '../../../Input';
import { Text } from '../../../Text';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { FeedFace } from '../../activityFeed/FeedParts/FeedFace';
import { ListCardRows } from '../../activityFeed/FeedParts/ListCardRows';
import { ListTip } from '../../lists/ListParts/ListTip';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { NfEmoji } from './NfEmoji';
import { NfFollow } from './NfFollow';
import { nfReactionLabel } from './nfBits';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** What a row opens into (variant `open`): the reactors, the whole message with quick reactions and a one-line reply, a small profile, three figures, or the file's buttons. */
export interface NfPanelProps {
  open: boolean;
  store: NotificationsStore;
  item: NfItem;
}

export function NfPanel({ open: isOpen, store, item }: NfPanelProps) {
  const t = useMessages(enDataNotifications);
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState(false);
  const send = () => {
    if (!draft.trim()) return;
    store.reply(item.id, draft);
    setDraft('');
  };
  const [qrx, setQrx] = useState<Record<string, boolean>>({});
  const first = item.who.split(' ')[0] ?? item.who;
  if (item.kind === 'rx') {
    return (
      <ListCardRows
        className={styles.panelCard}
        label={t('data.notifications.whoReacted')}
        rows={(item.reactors ?? []).map(([f, e, name]) => ({
          key: `${f}${e}`,
          lead: <FeedFace src={f} size={24} />,
          text: (
            <Text as="b" weight="semiBold" tone="primary">
              {name}
            </Text>
          ),
          end: (
            <>
              <VisuallyHidden>{t(`data.notifications.${nfReactionLabel(e)}`)}</VisuallyHidden>
              <NfEmoji id={e} size={18} />
            </>
          ),
        }))}
      />
    );
  }
  if (item.kind === 'men' && item.full) {
    return (
      <>
        <ChatMessage size="sm" surface="light">
          <Text as="div" size={12} weight="regular" leading="snug" tone="mutedOnFill">
            {item.where}
          </Text>
          {item.full}
        </ChatMessage>
        <div className={styles.qrx} role="group" aria-label={t('data.notifications.quickReactions')}>
          {['heart', 'grin', 'smile'].map((e) => (
            <ListTip key={e} label={t(`data.notifications.${nfReactionLabel(e)}`)}>
              <IconButton size={32} shape="round" look="secondary" className={styles.pb} data-act="qrx" tabIndex={-1} aria-pressed={!!qrx[e]} aria-label={t('data.notifications.reactWith', { name: t(`data.notifications.${nfReactionLabel(e)}`).toLowerCase() })} onClick={() => setQrx((q) => ({ ...q, [e]: !q[e] }))}>
                <NfEmoji id={e} size={18} />
              </IconButton>
            </ListTip>
          ))}
        </div>
        <Input
          size={40}
          pill
          className={styles.rfld}
          endAdornment={
            <ListTip label={t('data.notifications.sendReply')} shortcut="↵">
              <IconButton size={32} shape="round" look="primary" icon={iconSend} className={styles.send} data-act="send" tabIndex={-1} aria-label={t('data.notifications.sendReply')} aria-disabled={!draft.trim()} onClick={send} />
            </ListTip>
          }
          data-act="rin"
          tabIndex={-1}
          autoComplete="off"
          aria-label={t('data.notifications.replyLabel', { name: item.who })}
          placeholder={t('data.notifications.replyTo', { name: first })}
          value={draft}
          onValueChange={setDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              send();
            }
          }}
        />
      </>
    );
  }
  if (item.kind === 'fol') {
    return (
      <>
        <ListCardRows
          className={styles.panelCard}
          rows={[
            { key: 'who', text: <Text as="b" weight="semiBold" tone="primary">{item.who}</Text> },
            { key: 'a', text: item.profile?.[0] },
            { key: 'b', text: item.profile?.[1] },
          ]}
        />
        <div className={clsx(styles.ctl, styles.ctlFlat)}>
          <NfFollow store={store} item={item} />
          <FlatButton variant="white" size="xs" pill swapLeftIcon={<IconBase icon={iconMessage} size={14} />} rightIcon={false} data-act="msg" tabIndex={-1} onClick={() => store.opening(item.id, first)}>
            {t('data.notifications.message')}
          </FlatButton>
        </div>
      </>
    );
  }
  if (item.kind === 'dig') {
    return (
      <>
        <ListCardRows
          className={styles.panelCard}
          rows={(item.stats ?? []).map((n, i) => ({
            key: String(i),
            text: t(i === 0 ? 'data.notifications.statComments' : i === 1 ? 'data.notifications.statFiles' : 'data.notifications.statMentions'),
            end: (
              <Text as="b" size={14} weight="semiBold" tone="primary" numeric>
                <RollText look="digits" className={listRollClass} value={String(isOpen ? n : 0)} />
              </Text>
            ),
          }))}
        />
        <div className={clsx(styles.ctl, styles.ctlFlat)}>
          <FlatButton variant="primary" intent="neutral" size="xs" pill swapLeftIcon={<IconBase icon={iconArrowUpRight} size={14} />} rightIcon={false} data-act="digest" tabIndex={-1} onClick={() => store.opening(item.id, item.who)}>
            
            {t('data.notifications.openDigest')}
          </FlatButton>
        </div>
      </>
    );
  }
  if (item.kind === 'file' && item.file) {
    return (
      <div className={clsx(styles.ctl, styles.ctlFlat)}>
        <FlatButton variant="primary" intent="neutral" size="xs" pill swapLeftIcon={<IconBase icon={iconArrowUpRight} size={14} />} rightIcon={false} data-act="openf" tabIndex={-1} onClick={() => store.opening(item.id, item.file!.name)}>
          
          {t('data.notifications.openInFigma')}
        </FlatButton>
        <FlatButton variant="white" size="xs" pill leftIcon={false} rightIcon={false} data-act="save" tabIndex={-1} onClick={() => setSaved(true)}>
          <span className={styles.sw} key={String(saved)}>
            <IconBase icon={saved ? iconCheck : iconDownload} size={14} strokeWidth={saved ? 2 : 1.6} />
            {saved ? t('data.notifications.saved') : t('data.notifications.save')}
          </span>
        </FlatButton>
      </div>
    );
  }
  return null;
}
