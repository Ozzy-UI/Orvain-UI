import { type ReactNode, useId } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { iconChevronRight } from '@orvain/icons';
import { KbdKey } from '../../../KbdKey';
import { matchesQuery, useCommandMenu } from './CommandMenuContext';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export type CommandMenuItemLayout = 'compact' | 'detailed';

/** Detailed-row media frame: grey 40px tile (Left Icon), round (Avatar) or unboxed (Brand / Company / Flag). */
/** `outlined` = white tile with a border (website "Create a new doc"). */
export type CommandMenuItemMediaShape = 'tile' | 'round' | 'plain' | 'outlined';

export interface CommandMenuItemProps {
  layout?: CommandMenuItemLayout;
  icon?: ReactNode;
  modalIcon?: ReactNode;
  /** Frame around `modalIcon` (detailed rows). */
  modalIconShape?: CommandMenuItemMediaShape;
  title: string;
  /** Figma "(Sub-Label)" shown after the title. */
  subLabel?: string;
  description?: string;
  /** Figma in-row tags. */
  tags?: ReadonlyArray<string>;
  /** Extra search terms matched by the built-in filter (besides title and description). */
  keywords?: ReadonlyArray<string>;
  badge?: string;
  badgeVariant?: 'default' | 'success';
  badgeIcon?: ReactNode;
  showChevron?: boolean;
  shortcut?: string;
  /** Free trailing content, e.g. an AvatarGroup (Figma avatar-group rows). */
  trailing?: ReactNode;
  disabled?: boolean;
  className?: string;
  /** Runs the command — on click, or Enter while the option is active. */
  onClick?: () => void;
}

/**
 * One option of the command list (role="option"). Not a Tab stop: focus stays
 * in the search and the active option is exposed with aria-activedescendant.
 */
export const CommandMenuItem = ({
  layout = 'compact',
  icon,
  modalIcon,
  modalIconShape = 'tile',
  title,
  subLabel,
  description,
  tags,
  keywords,
  badge,
  badgeVariant = 'default',
  badgeIcon,
  showChevron = false,
  shortcut,
  trailing,
  disabled = false,
  className,
  onClick,
}: CommandMenuItemProps) => {
  const ctx = useCommandMenu();
  const id = useId();
  const isDetailed = layout === 'detailed';
  const searchFields = [title, subLabel, description, ...(tags ?? []), ...(keywords ?? [])];
  const hidden = !!ctx?.filter && !matchesQuery(ctx.query, searchFields);
  const active = ctx?.activeId === id;

  const run = () => {
    if (disabled) return;
    onClick?.();
    ctx?.onItemSelect();
  };

  return (
    <div
      id={id}
      className={clsx(
        styles.item,
        isDetailed ? styles.itemDetailed : styles.itemCompact,
        className,
      )}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      hidden={hidden}
      onClick={run}
      // Focus normally stays in the search (Enter there runs the active
      // option); should an option itself get focus, Enter / Space run it too.
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        run();
      }}
      // Keep focus in the search when an option is clicked.
      onMouseDown={(e) => e.preventDefault()}
      onMouseMove={() => {
        if (ctx && !active && !disabled) ctx.setActiveId(id);
      }}
    >
      {isDetailed && modalIcon && (
        <div
          className={clsx(
            styles.itemModalIcon,
            modalIconShape === 'round' && styles.itemModalIconRound,
            modalIconShape === 'plain' && styles.itemModalIconPlain,
            modalIconShape === 'outlined' && styles.itemModalIconOutlined,
          )}
          aria-hidden="true"
        >
          {modalIcon}
        </div>
      )}
      {!isDetailed && icon && (
        <span className={styles.itemIcon} aria-hidden="true">{icon}</span>
      )}
      <div className={clsx(styles.itemText, isDetailed && description && styles.itemTextGap)}>
        <span className={styles.itemTitleRow}>
          <span className={clsx(styles.itemTitle, !isDetailed && styles.itemTitleRegular)}>
            {title}
          </span>
          {subLabel && <span className={styles.itemSubLabel}>{subLabel}</span>}
        </span>
        {description && (
          <span className={styles.itemDescription}>{description}</span>
        )}
      </div>
      {tags && tags.length > 0 && (
        <span className={styles.itemTags}>
          {tags.map((tag) => (
            <span key={tag} className={styles.itemTag}>{tag}</span>
          ))}
        </span>
      )}
      {badge && (
        <span
          className={clsx(
            styles.itemBadge,
            badgeVariant === 'success' && styles.itemBadgeSuccess,
          )}
        >
          {badge}
          {badgeIcon}
        </span>
      )}
      {trailing && <span className={styles.itemTrailing}>{trailing}</span>}
      {shortcut && <KbdKey label={shortcut} />}
      {showChevron && (
        <span className={styles.itemChevron} aria-hidden="true">
          <IconBase
            icon={iconChevronRight}
            size={16}
            className={styles.itemChevronIcon}
          />
        </span>
      )}
    </div>
  );
};

CommandMenuItem.displayName = 'CommandMenuItem';
