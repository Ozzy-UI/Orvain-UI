import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { KbdKey, type KbdKeySize } from '../../../KbdKey';

export interface KeycapsProps {
  keys: readonly string[];
  className?: string;
  /** A row's keycaps: hidden in the bottom sheet. */
  row?: boolean;
  /** `xs` in a row (default), `2xs` in a footer strip of hints. */
  size?: KbdKeySize;
}

/** Keycaps, quiet by default. */
export function Keycaps({ keys, className, row = false, size = 'xs' }: KeycapsProps) {
  return (
    <span className={clsx(styles.kc, row && styles.kcRow, className)} aria-hidden="true">
      {keys.map((k, i) => (
        <KbdKey key={i} size={size} quiet label={k} />
      ))}
    </span>
  );
}
