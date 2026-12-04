import type { ReactNode } from 'react';
import type { IconSource } from '@orvain/icons';
import { IconTile } from '../../../IconTile';
import { EmptyState } from '../../state/EmptyState';
import styles from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';

/** An empty or done state: the shared EmptyState (list size) with an icon disc, a title, a line and an optional action. Internal to the list blocks. */
export interface ListZeroProps {
  icon: IconSource;
  title: string;
  hint?: string;
  /** An action under the text (Clear search). */
  children?: ReactNode;
}

export function ListZero({ icon, title, hint, children }: ListZeroProps) {
  return (
    <EmptyState
      inline
      illustration={false}
      className={styles.zero}
      icon={<IconTile appearance="soft" intent="neutral" size={40} shape="circle" icon={icon} iconSize={20} />}
      title={title}
      description={hint}
      actions={children}
    />
  );
}
