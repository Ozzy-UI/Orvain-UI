import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';

export interface KeyFootProps {
  children: ReactNode;
  className?: string;
}

/** The footer strip of keycap hints. */
export function KeyFoot({ children, className }: KeyFootProps) {
  return (
    <div className={clsx(styles.foot, className)} aria-hidden="true">
      {children}
    </div>
  );
}
