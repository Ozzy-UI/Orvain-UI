import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/nav/PagerBlocks/PagerBlocks.module.css';
export interface PagerCardProps {
  className?: string | undefined;
  children: ReactNode;
}


export function PagerCard({
  className,
  children,
}: PagerCardProps) {
  return <div className={clsx(styles.card, className)}>{children}</div>;
}
