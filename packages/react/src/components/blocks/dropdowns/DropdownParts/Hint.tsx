import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { Keycaps } from './Keycaps';

export interface HintProps {
  keys: readonly string[];
  children: ReactNode;
  className?: string;
}

/** A hint of the footer strip: its keycaps (2xs) and the word they do. */
export function Hint({ keys, children, className }: HintProps) {
  return (
    <span className={clsx(styles.k, className)}>
      <Keycaps keys={keys} size="2xs" />
      {children}
    </span>
  );
}
