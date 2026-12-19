import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/IconButton/IconButton.module.css';

export interface IconButtonFaceProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  icon: IconSource;
  /** 20 or 24. */
  size: 20 | 24;
  /** Default `plain`. */
  look?: 'plain' | 'solid';
  /** Default `rounded`. */
  shape?: 'rounded' | 'round';
}

const SIZE_GLYPH = { 20: 12, 24: 14 } as const;

/**
 * Internal: IconButton's look on a hidden span, for an action drawn inside a
 * control that can't hold a button (an option). The control handles the click
 * (match `[data-own]` or a data attribute of the caller's); the keyboard
 * reaches the same action another way. Not exported.
 */
export function IconButtonFace({ icon, size, look = 'plain', shape = 'rounded', className, ...rest }: IconButtonFaceProps) {
  return (
    <span {...rest} data-size={size} aria-hidden="true" className={clsx(styles.root, look === 'solid' && styles.lookSolid, shape === 'round' && styles.shapeRound, className)}>
      <span className={styles.glyph}>
        <IconBase icon={icon} size={SIZE_GLYPH[size]} />
      </span>
    </span>
  );
}
