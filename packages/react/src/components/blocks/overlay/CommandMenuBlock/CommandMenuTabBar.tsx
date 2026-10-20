import { type HTMLAttributes, type KeyboardEvent, type ReactNode, useEffect, useId, useRef } from 'react';
import { clsx } from 'clsx';
import { HorizontalTabItem } from '../../../HorizontalTabItem';
import { useListNavigation } from '../../../../internal/useListNavigation';
import { useCommandMenu } from './CommandMenuContext';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuTab {
  key: string;
  label?: string;
  icon?: ReactNode;
  /** Accessible name for an icon-only tab. */
  'aria-label'?: string;
  active?: boolean;
  /** @deprecated No effect: every tab now takes an equal-width slot. */
  flush?: boolean;
}

export interface CommandMenuTabBarProps extends Pick<HTMLAttributes<HTMLElement>, 'aria-label'> {
  tabs: CommandMenuTab[];
  className?: string;
  onTabClick?: (key: string) => void;
  /** Prefix of the tab ids (`${idPrefix}-${key}`). Defaults to a generated id. */
  idPrefix?: string;
  /** id of the tabpanel the tabs control. Defaults to the CommandMenuBlock's content area. */
  panelId?: string;
}

/** APG tabs with roving tabindex: ←/→ (and Home/End) move and activate. */
export const CommandMenuTabBar = ({
  tabs,
  className,
  'aria-label': ariaLabel = 'Filter results',
  onTabClick,
  idPrefix: idPrefixProp,
  panelId: panelIdProp,
}: CommandMenuTabBarProps) => {
  const ctx = useCommandMenu();
  const generated = useId();
  const idPrefix = idPrefixProp ?? `${generated}-tab`;
  const panelId = panelIdProp ?? ctx?.panelId;
  const activeKey = tabs.find((t) => t.active)?.key;
  const activeTabId = activeKey !== undefined ? `${idPrefix}-${activeKey}` : null;
  const setTabsActiveId = ctx?.setTabsActiveId;
  // Tell the block which tab labels its tabpanel.
  useEffect(() => {
    setTabsActiveId?.(activeTabId);
    return () => setTabsActiveId?.(null);
  }, [activeTabId, setTabsActiveId]);

  // Set while an arrow / Home / End key is handled: moving there activates
  // the tab, while focus alone (a click's focus) leaves that to the click.
  const movingByKey = useRef(false);
  const nav = useListNavigation({
    count: tabs.length,
    orientation: 'horizontal',
    activeIndex: tabs.findIndex((t) => t.active),
    onActiveIndexChange: (index) => {
      if (movingByKey.current) onTabClick?.(tabs[index]!.key);
    },
  });

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTabClick?.(tabs[index]!.key);
      return;
    }
    movingByKey.current = true;
    nav.onKeyDown(e);
    movingByKey.current = false;
  };

  return (
    <div className={clsx(styles.tabBar, className)} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab, i) => (
        <HorizontalTabItem
          key={tab.key}
          className={clsx(styles.tabItem, !tab.label && styles.tabItemIcon)}
          id={`${idPrefix}-${tab.key}`}
          active={!!tab.active}
          label={tab.label ?? ''}
          leftIcon={tab.icon != null}
          leadingIcon={tab.icon}
          rightIcon={false}
          aria-controls={panelId}
          aria-label={tab.label ? undefined : tab['aria-label']}
          {...nav.getItemProps(i)}
          onClick={() => onTabClick?.(tab.key)}
          onKeyDown={(e) => onKeyDown(e, i)}
        />
      ))}
    </div>
  );
};

CommandMenuTabBar.displayName = 'CommandMenuTabBar';
