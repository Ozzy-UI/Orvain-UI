import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Menu/Menu.module.css';

export interface MenuProps extends HTMLAttributes<HTMLDivElement> {
  /** The card's role: `menu` (default), or `listbox`, `dialog`, `none`… for other popups. */
  role?: string;
  /** A fixed width: a number is px, a string any CSS length. Unset hugs the rows. */
  width?: number | string;
  /** No padding: the card's sections carry their own (one list of rows per section). */
  flush?: boolean;
}

/**
 * Menu — the card surface menu rows sit in: radius 16, padding 6, an inset
 * hairline ring and a quiet lift. It draws the look only; the popup that owns
 * it places it (pass `className`, `style`, `ref`, `id`, `onKeyDown`). Rows are
 * `DropdownMenuItem`s; `MenuSeparator` rules groups apart.
 */
export const Menu = forwardRef<HTMLDivElement, MenuProps>(({ role = 'menu', width, flush = false, className, style, children, ...rest }, ref) => (
  <div
    ref={ref}
    role={role}
    className={clsx(styles.root, width != null && styles.sized, flush && styles.flush, className)}
    style={width != null ? ({ '--menu-width': typeof width === 'number' ? `${width}px` : width, ...style } as CSSProperties) : style}
    {...rest}
  >
    {children}
  </div>
));
Menu.displayName = 'Menu';

export type MenuSeparatorProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

/** A rule between groups of rows in a Menu (`role="separator"`). */
export const MenuSeparator = forwardRef<HTMLDivElement, MenuSeparatorProps>(({ className, ...rest }, ref) => (
  <div ref={ref} role="separator" className={clsx(styles.separator, className)} {...rest} />
));
MenuSeparator.displayName = 'MenuSeparator';
