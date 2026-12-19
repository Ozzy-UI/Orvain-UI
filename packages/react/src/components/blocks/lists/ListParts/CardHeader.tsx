import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Heading } from '../../../Heading';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/lists/ListParts/CardHeader.module.css';

/** The head of a list card: a tile, a title with one line under it, and something at the end. Internal to the list blocks. */
export interface CardHeaderProps {
  /** In front of the text: an icon tile. */
  leading?: ReactNode;
  /** The card's title (a level-3 heading). */
  title: string;
  /** The line under the title. */
  description?: ReactNode;
  /** After the text: a button, a badge, a count. */
  end?: ReactNode;
  className?: string;
}

export function CardHeader({ leading, title, description, end, className }: CardHeaderProps) {
  return (
    <div className={clsx(styles.root, className)}>
      {leading != null && <span className={styles.leading}>{leading}</span>}
      <div className={styles.text}>
        <Heading level={3} size={16} weight="semiBold" className={styles.title}>
          {title}
        </Heading>
        {description != null && (
          <Text as="p" size={14} tone="muted" className={styles.description}>
            {description}
          </Text>
        )}
      </div>
      {end != null && <span className={styles.end}>{end}</span>}
    </div>
  );
}
