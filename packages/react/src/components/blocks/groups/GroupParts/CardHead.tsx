import { type ReactNode } from 'react';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import { BlockCardHead } from './BlockCardHead';
export interface CardHeadProps {
  lead?: ReactNode;
  /** The title. */
  children: ReactNode;
  sub?: string | undefined;
  meta?: ReactNode;
}


export function CardHead({
  lead,
  children,
  sub,
  meta,
}: CardHeadProps) {
  return <BlockCardHead className={styles.hd} textClass={styles.hdText} lead={lead} title={children} sub={sub} meta={meta} />;
}
