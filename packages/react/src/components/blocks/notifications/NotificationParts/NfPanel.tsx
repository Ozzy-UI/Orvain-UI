import { useState } from 'react';
import { iconArrowUpRight, iconCheck, iconDownload, iconMessage, iconSend } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import { Input } from '../../../Input';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { NfEmoji } from './NfEmoji';
import { NfFace } from './NfFace';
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
      <div className={styles.whoL} role="list" aria-label={t('data.notifications.whoReacted')}>
        {(item.reactors ?? []).map(([f, e, name]) => (
          <div className={styles.wr} role="listitem" key={`${f}${e}`}>
            <NfFace src={f} size="sm" />
            <b>{name}</b>
            <VisuallyHidden>{t(`data.notifications.${nfReactionLabel(e)}`)}</VisuallyHidden>
            <NfEmoji id={e} size={18} />
          </div>
        ))}
      </div>
    );
  }
  if (item.kind === 'men' && item.full) {
    return (
      <>
        <div className={styles.bubx}>
          <span className={styles.ctx}>{item.where}</span>
          {item.full}
        </div>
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
        <div className={styles.prof}>
          <b>{item.who}</b>
          <span>{item.profile?.[0]}</span>
          <span>{item.profile?.[1]}</span>
        </div>
        <div className={styles.ctl} style={{ marginTop: 0 }}>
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
        <div className={styles.stats}>
          {(item.stats ?? []).map((n, i) => (
            <div key={i}>
              <b>
                <RollText look="digits" className={listRollClass} value={String(isOpen ? n : 0)} />
              </b>
              <span>{t(i === 0 ? 'data.notifications.statComments' : i === 1 ? 'data.notifications.statFiles' : 'data.notifications.statMentions')}</span>
            </div>
          ))}
        </div>
        <div className={styles.ctl} style={{ marginTop: 0 }}>
          <FlatButton variant="primary" intent="neutral" size="xs" pill swapLeftIcon={<IconBase icon={iconArrowUpRight} size={14} />} rightIcon={false} data-act="digest" tabIndex={-1} onClick={() => store.opening(item.id, item.who)}>
            
            {t('data.notifications.openDigest')}
          </FlatButton>
        </div>
      </>
    );
  }
  if (item.kind === 'file' && item.file) {
    return (
      <div className={styles.ctl} style={{ marginTop: 0 }}>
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
