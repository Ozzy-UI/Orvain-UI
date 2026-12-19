import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { Skeleton } from '../Skeleton';
import { Text } from '../Text';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

/** What a `KeyValueList` hands its items: the list-wide loading state and empty placeholder. */
export const KeyValueListContext = createContext<{ loading: boolean; emptyValue: ReactNode; truncateLabels?: boolean }>({ loading: false, emptyValue: '—' });

export interface KeyValueItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The label (the `<dt>`): text, or rich content such as an icon and text. */
  label: ReactNode;
  /** Glyph before the label (14 px, in `--key-value-icon-color`). */
  icon?: IconSource | undefined;
  /** Draws a Skeleton text line in place of the value. Defaults to the list's `loading`. */
  loading?: boolean | undefined;
  /** What an empty value (null, undefined or '') shows. Defaults to the list's `emptyValue` ("—"). */
  emptyValue?: ReactNode;
  /** The value (the `<dd>`). */
  children?: ReactNode;
}

/** KeyValueItem — one pair of a `KeyValueList`: a `<div>` holding the `<dt>` label and the `<dd>` value. */
export const KeyValueItem = forwardRef<HTMLDivElement, KeyValueItemProps>(function KeyValueItem(
  { label, icon, loading, emptyValue, className, children, ...rest },
  ref,
) {
  const ctx = useContext(KeyValueListContext);
  const isLoading = loading ?? ctx.loading;
  const isEmpty = children == null || children === '';
  return (
    <div ref={ref} className={clsx(styles.item, className)} {...rest}>
      <dt className={clsx(styles.label, icon != null && styles.withIcon)}>
        {icon != null && <IconBase icon={icon} size={14} className={styles.icon} />}
        {ctx.truncateLabels && typeof label === 'string' ? (
          <Text as="span" truncate fullTextOnHover size="inherit" weight="inherit" tone="inherit" leading="inherit" family="inherit" tracking="inherit">
            {label}
          </Text>
        ) : (
          label
        )}
      </dt>
      <dd className={clsx(styles.value, !isLoading && isEmpty && styles.empty)}>
        {isLoading ? <Skeleton shape="text" size="md" width="60%" /> : isEmpty ? (emptyValue ?? ctx.emptyValue) : children}
      </dd>
    </div>
  );
});
