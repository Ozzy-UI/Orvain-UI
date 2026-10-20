import { forwardRef, type HTMLAttributes, Fragment } from 'react';
import { clsx } from 'clsx';
import { KbdKey, type KbdKeyProps } from '../KbdKey';
import styles from '@orvain/styles/components/KbdShortcutGroup/KbdShortcutGroup.module.css';


/** A key cap: a plain label string, or overrides (e.g. `arrow`) forwarded to `<KbdKey>`. */
export type KbdShortcutGroupKey = string | Pick<KbdKeyProps, 'label' | 'arrow' | 'aria-label' | 'shadow'>;

export interface KbdShortcutGroupItem {
  /** Ordered key caps rendered for this shortcut, e.g. ["⌘", "K"] or `{ arrow: 'up', label: '', 'aria-label': 'Up arrow' }`. */
  keys: KbdShortcutGroupKey[];
  /** Text label describing what the shortcut does, e.g. "Open command menu". */
  label: string;
}

export interface KbdShortcutGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Shortcut definitions rendered left-to-right as a footer bar. */
  items: KbdShortcutGroupItem[];
  /** Visual separator rendered between groups. Omit for no separator. */
  separator?: string;
  className?: string;
  /** Overrides forwarded to each inner `<KbdKey>`. */
  kbdProps?: Partial<KbdKeyProps>;
}

export const KbdShortcutGroup = forwardRef<HTMLDivElement, KbdShortcutGroupProps>(
  ({ items, separator, className, kbdProps, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.root, className)} {...rest}>
      {items.map((item, itemIndex) => (
        <Fragment key={`${item.label}-${itemIndex}`}>
          {itemIndex > 0 && separator && (
            <span className={styles.separator} aria-hidden="true">
              {separator}
            </span>
          )}
          <div className={styles.item}>
            <span className={styles.keys}>
              {item.keys.map((key, keyIndex) =>
                typeof key === 'string' ? (
                  <KbdKey key={`${key}-${keyIndex}`} label={key} {...kbdProps} />
                ) : (
                  <KbdKey key={`${key.arrow ?? key.label}-${keyIndex}`} {...kbdProps} {...key} />
                ),
              )}
            </span>
            <span className={styles.label}>{item.label}</span>
          </div>
        </Fragment>
      ))}
    </div>
  ),
);

KbdShortcutGroup.displayName = 'KbdShortcutGroup';
