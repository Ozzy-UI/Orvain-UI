import { titleWhenCut } from '@orvain/utils';
import { forwardRef, type HTMLAttributes, Fragment } from 'react';
import { clsx } from 'clsx';
import { KbdKey, type KbdKeyProps, type KbdKeySize, type KbdKeySurface } from '../KbdKey';
import styles from '@orvain/styles/components/KbdShortcutGroup/KbdShortcutGroup.module.css';


/** A key cap: a plain label string, or overrides (e.g. `arrow`) forwarded to `<KbdKey>`. */
export type KbdShortcutGroupKey = string | Pick<KbdKeyProps, 'label' | 'arrow' | 'aria-label' | 'shadow'>;

export interface KbdShortcutGroupItem {
  /** Ordered key caps rendered for this shortcut, e.g. ["⌘", "K"] or `{ arrow: 'up', label: '', 'aria-label': 'Up arrow' }`. */
  keys: KbdShortcutGroupKey[];
  /** Text label describing what the shortcut does, e.g. "Open command menu".
   *  Omit it for a bare key combo (e.g. ⌘ ↵ inside a button). */
  label?: string;
}

export interface KbdShortcutGroupProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Shortcut definitions rendered left-to-right as a footer bar. */
  items: KbdShortcutGroupItem[];
  /** Visual separator rendered between groups. Omit for no separator. */
  separator?: string;
  className?: string;
  /** Key size, passed to every `<KbdKey>`. `md` (default) is the Figma 32px
   *  cap with 14px labels. Code only: `xs` (20px) and `2xs` (18px) make the
   *  keyboard-hint strip of a menu footer, with 12px muted labels. */
  size?: KbdKeySize;
  /** Quiet keys (no hairline, faint wash), passed to every `<KbdKey>`. Default false. */
  quiet?: boolean;
  /** The surface the strip sits on, passed to every `<KbdKey>`: `ink` for a dark
   *  surface (a primary button, a dark tooltip), see {@link KbdKeySurface}. Default `default`. */
  surface?: KbdKeySurface;
  /** Overrides forwarded to each inner `<KbdKey>` (they win over `size` / `quiet`). */
  kbdProps?: Partial<KbdKeyProps>;
}

const SIZE_CLASS: Record<KbdKeySize, string | undefined> = {
  md: undefined,
  xs: styles.sizeXs,
  '2xs': styles.size2xs,
};

export const KbdShortcutGroup = forwardRef<HTMLSpanElement, KbdShortcutGroupProps>(
  ({ items, separator, className, size = 'md', quiet = false, surface = 'default', kbdProps, ...rest }, ref) => {
    const keyProps: Partial<KbdKeyProps> = { size, quiet, surface, ...kbdProps };
    return (
      <span ref={ref} className={clsx(styles.root, SIZE_CLASS[size], surface === 'ink' && styles.surfaceInk, className)} data-kbd="" {...rest}>
        {items.map((item, itemIndex) => (
          <Fragment key={`${item.label ?? ''}-${itemIndex}`}>
            {itemIndex > 0 && separator && (
              <span className={styles.separator} aria-hidden="true">
                {separator}
              </span>
            )}
            <span className={styles.item}>
              <span className={styles.keys}>
                {item.keys.map((key, keyIndex) =>
                  typeof key === 'string' ? (
                    <KbdKey key={`${key}-${keyIndex}`} label={key} {...keyProps} />
                  ) : (
                    <KbdKey key={`${key.arrow ?? key.label}-${keyIndex}`} {...keyProps} {...key} />
                  ),
                )}
              </span>
              {item.label ? (
                <span className={styles.label} onPointerEnter={titleWhenCut}>
                  {item.label}
                </span>
              ) : null}
            </span>
          </Fragment>
        ))}
      </span>
    );
  },
);

KbdShortcutGroup.displayName = 'KbdShortcutGroup';
