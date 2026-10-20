import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuEmptyStateProps {
  title?: string;
  description?: string;
  avatarGroup?: ReactNode;
  className?: string;
}

export const CommandMenuEmptyState = ({
  title,
  description,
  avatarGroup,
  className,
}: CommandMenuEmptyStateProps) => {
  return (
    <div className={clsx(styles.emptyState, className)}>
      {avatarGroup && (
        <div className={styles.emptyAvatarGroup}>{avatarGroup}</div>
      )}
      <div>
        <p className={styles.emptyTitle}>{title}</p>
        {description && (
          <p className={styles.emptyDescription}>
            {description.split('\n').map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
};

CommandMenuEmptyState.displayName = 'CommandMenuEmptyState';
