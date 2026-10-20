import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import { FilterIcon, SettingsIcon } from './CommandMenuFigmaIcons';
import { FlatButton } from '../../../FlatButton';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuTag {
  key: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
}

export type CommandMenuFilterTagsVariant = 'default' | 'muted';

export interface CommandMenuFilterTagsProps {
  tags: CommandMenuTag[];
  variant?: CommandMenuFilterTagsVariant;
  showFilterButton?: boolean;
  showSettingsButton?: boolean;
  onTagClick?: (key: string) => void;
  onFilterClick?: () => void;
  onSettingsClick?: () => void;
  className?: string;
}

export const CommandMenuFilterTags = ({
  tags,
  variant = 'default',
  showFilterButton = true,
  showSettingsButton = true,
  onTagClick,
  onFilterClick,
  onSettingsClick,
  className,
}: CommandMenuFilterTagsProps) => {
  return (
    <div className={clsx(styles.tagFilterRow, className)}>
      {tags.map((tag) => (
        // Toggle buttons: aria-pressed exposes the active filter.
        <FlatButton
          key={tag.key}
          className={clsx(styles.tag, variant === 'muted' && !tag.active && styles.tagMuted)}
          variant={tag.active ? 'primary' : variant === 'muted' ? 'tertiary' : 'secondary'}
          intent="neutral"
          size="2xs"
          leftIcon={false}
          rightIcon={false}
          swapLeftIcon={tag.icon ? <span className={styles.tagIcon}>{tag.icon}</span> : null}
          aria-pressed={!!tag.active}
          onClick={() => onTagClick?.(tag.key)}
        >
          {tag.label}
        </FlatButton>
      ))}
      {(showFilterButton || showSettingsButton) && (
        <div className={styles.tagFilterActions}>
          <div className={styles.tagFilterBlur} aria-hidden="true" />
          {showFilterButton && (
            <FlatButton
              className={styles.tagFilterBtn}
              variant="secondary"
              intent="neutral"
              size="xs"
              pill
              iconOnly
              label="Filter"
              onClick={onFilterClick}
              style={{ zIndex: 3 }}
              swapSoloIcon={<FilterIcon />}
            />
          )}
          {showSettingsButton && (
            <FlatButton
              className={styles.tagFilterBtn}
              variant="secondary"
              intent="neutral"
              size="xs"
              pill
              iconOnly
              label="Settings"
              onClick={onSettingsClick}
              style={{ zIndex: 2 }}
              swapSoloIcon={<SettingsIcon />}
            />
          )}
        </div>
      )}
    </div>
  );
};

CommandMenuFilterTags.displayName = 'CommandMenuFilterTags';
