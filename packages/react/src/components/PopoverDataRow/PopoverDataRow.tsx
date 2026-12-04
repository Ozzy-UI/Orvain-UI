import { titleWhenCut } from '@orvain/utils';
import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { chartColorVar, type ChartColor } from '@orvain/utils';
import { IconTile } from '../IconTile';
import styles from '@orvain/styles/components/PopoverDataRow/PopoverDataRow.module.css';

export interface PopoverDataRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Category name — Figma `category` (e.g. "Desktop"). */
  label: ReactNode;
  /** Count shown on the right — Figma `count`. */
  value: ReactNode;
  /** Series colour of the 16px dot (Icon=No). Defaults to `blue`. */
  color?: ChartColor | undefined;
  /** Figma Icon=Yes: a 28px key-icon tile with this registry glyph replaces
   *  the dot (Figma default `computer`). */
  icon?: IconSource | undefined;
}

/**
 * PopoverDataRow — Figma "Data Impression Basic [1.0]" (5278:3836): one
 * category row of a data popover (dot or icon tile, label, count). The dot
 * and the tile are decorative; the row reads "Desktop 1".
 */
export const PopoverDataRow = forwardRef<HTMLDivElement, PopoverDataRowProps>(
  ({ label, value, color = 'blue', icon, className, style, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(styles.root, className)}
      data-icon={icon ? 'yes' : 'no'}
      style={{ '--ods-impression-color': chartColorVar(color, 'fill'), ...style } as CSSProperties}
      {...rest}
    >
      {icon ? (
        <IconTile className={styles.tile} icon={icon} size="sm" />
      ) : (
        <span className={styles.dot} aria-hidden="true" />
      )}
      <span className={styles.label} onPointerEnter={titleWhenCut}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  ),
);
PopoverDataRow.displayName = 'PopoverDataRow';
