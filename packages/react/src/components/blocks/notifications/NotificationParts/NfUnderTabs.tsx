import { NF_ACCENT_TABS, NF_TABS, enDataNotifications, nfTabCount, type NfState, type NotificationsStore } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { HorizontalTabMenu } from '../../../HorizontalTabMenu';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

const TAB_KEY = { all: 'tabAll', men: 'tabMentions', fol: 'tabFollowing', unread: 'tabUnread', inbox: 'tabInbox', later: 'tabLater' } as const;

/** Underlined tabs (APG tabs, automatic activation): one bar slides to the picked tab and the counts roll. */
export interface NfUnderTabsProps {
  state: NfState;
  store: NotificationsStore;
  label: string;
  panelId: string;
  tabId: (v: string) => string;
}

export function NfUnderTabs({ state, store, label, panelId, tabId }: NfUnderTabsProps) {
  const t = useMessages(enDataNotifications);
  const tabs = NF_TABS[state.variant];
  const accent = NF_ACCENT_TABS[state.variant];
  const items = tabs.map((v) => {
    const c = nfTabCount(state, v);
    return { label: t(`data.notifications.${TAB_KEY[v as keyof typeof TAB_KEY]}`), ...(c ? { count: c } : {}), id: tabId(v), panelId, ...(accent.includes(v) ? { countLook: 'brand' as const } : {}) };
  });
  return (
    <div className={styles.utabs}>
      <HorizontalTabMenu appearance="underline" rollCount countLook="pill" aria-label={label} items={items} value={Math.max(0, tabs.indexOf(state.tab))} onValueChange={(i) => store.setTab(tabs[i] ?? '')} />
    </div>
  );
}
