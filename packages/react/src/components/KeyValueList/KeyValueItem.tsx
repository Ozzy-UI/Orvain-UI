import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

export interface KeyValueItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The label (the `<dt>`): text, or rich content such as an icon and text. */
  label: ReactNode;
  /** Glyph before the label (14 px, in `--key-value-icon-color`). */
  icon?: IconSource | undefined;
  /** The value (the `<dd>`). */
  children?: ReactNode;
}

/** KeyValueItem — one pair of a `KeyValueList`: a `<div>` holding the `<dt>` label and the `<dd>` value. */
export const KeyValueItem = forwardRef<HTMLDivElement, KeyValueItemProps>(function KeyValueItem(
  { label, icon, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={clsx(styles.item, className)} {...rest}>
      <dt className={clsx(styles.label, icon != null && styles.withIcon)}>
        {icon != null && <IconBase icon={icon} size={14} className={styles.icon} />}
        {label}
      </dt>
      <dd className={styles.value}>{children}</dd>
    </div>
  );
});
