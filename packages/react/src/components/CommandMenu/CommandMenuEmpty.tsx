import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { EmptyState } from '../blocks/state/EmptyState';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuEmptyProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** What is missing ("No results for “x”"). */
  title: ReactNode;
  /** What to try instead. */
  description?: ReactNode;
  /** A small visual above the text (a few faces, a glyph). */
  icon?: ReactNode;
}

/** The empty result: an inline empty state (the compact isometric picture, menu sizes). */
export function CommandMenuEmpty({ title, description, icon, className, ...rest }: CommandMenuEmptyProps) {
  return (
    <EmptyState
      inline
      compact
      title={title}
      description={description}
      icon={icon}
      className={clsx(styles.empty, className)}
      {...rest}
    />
  );
}
