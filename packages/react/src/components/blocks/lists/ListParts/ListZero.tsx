import type { ReactNode } from 'react';
import type { IllustrationName } from '@orvain/assets';
import { EmptyState } from '../../state/EmptyState';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

/** An empty or done state: the shared EmptyState (compact) with an isometric illustration, a title, a line and an optional action. Internal to the list blocks. */
export interface ListZeroProps {
  /** The isometric artwork. Default the search one (no result). */
  illustration?: IllustrationName;
  title: string;
  hint?: string;
  /** An action under the text (Clear search). */
  children?: ReactNode;
}

export function ListZero({ illustration = 'search-outlined-floor', title, hint, children }: ListZeroProps) {
  return (
    <EmptyState
      compact
      illustration={illustration}
      className={styles.zero}
      title={title}
      description={hint}
      actions={children}
    />
  );
}
