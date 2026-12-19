import { forwardRef, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import { iconChevronRight } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { Text } from '../Text';
import styles from '@orvain/styles/components/ListRow/ListRow.module.css';

/** Row height: `sm` 40 (compact menus), `md` 44 (the menu row), `lg` 56 (cards and sheets). */
export type ListRowSize = 'sm' | 'md' | 'lg';
/** `plain`: clear until hover. `filled`: a soft fill at rest. */
export type ListRowLook = 'plain' | 'filled';
/** `danger` draws the row in the error ink. */
export type ListRowTone = 'default' | 'danger';

export interface ListRowProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /** The words of the row. */
  title: ReactNode;
  /** A second, quieter line under the title. */
  description?: ReactNode;
  /** In front of the text: an Icon Tile, an Avatar, a file icon, a ring, a radio dot. */
  leading?: ReactNode;
  /** Quiet text at the end: a value, a size, a count, a shortcut. */
  meta?: ReactNode;
  /** After the text and the meta: a Badge, a dot, a meter, an icon. */
  trailing?: ReactNode;
  /** A chevron at the very end: the row leads somewhere. */
  chevron?: boolean | undefined;
  /**
   * `div`: a static row that only displays (no hover, no press, no pointer, no button).
   * Ignores `href`, `onClick` and `selected`.
   */
  as?: 'div' | undefined;
  /** Makes the row a link. */
  href?: string | undefined;
  /** With `href`. */
  target?: string | undefined;
  /** With `href`. */
  rel?: string | undefined;
  /** Default `md`. */
  size?: ListRowSize | undefined;
  /** Default `plain`. */
  look?: ListRowLook | undefined;
  /** Default `default`. */
  tone?: ListRowTone | undefined;
  /**
   * The row is the current choice. It sets `aria-checked` with a radio, checkbox or
   * switch `role`, `aria-selected` with `option` / `tab` / `row`, `aria-current` on a
   * link and `aria-pressed` on a plain button.
   */
  selected?: boolean | undefined;
  /** Cannot be pressed. */
  disabled?: boolean | undefined;
  /** No padding and no hover tint: the row sits inside a table cell or a card that has its own. */
  flush?: boolean | undefined;
  /** Keeps each line of text on one line, cut with an ellipsis. */
  truncate?: boolean | undefined;
}

const CHECKED_ROLES = new Set(['radio', 'menuitemradio', 'menuitemcheckbox', 'checkbox', 'switch']);
const SELECTED_ROLES = new Set(['option', 'tab', 'row', 'gridcell']);

/** The ARIA attribute that says "this row is the current choice", by element and role. */
function selectedAttrs(selected: boolean | undefined, role: string | undefined, link: boolean): Record<string, boolean | 'true' | undefined> {
  if (role && CHECKED_ROLES.has(role)) return { 'aria-checked': selected === true };
  if (role && SELECTED_ROLES.has(role)) return { 'aria-selected': selected === true };
  if (selected === undefined || role) return {};
  return link ? { 'aria-current': selected ? 'true' : undefined } : { 'aria-pressed': selected };
}

/**
 * ListRow: one pressable row. Something in front (an Icon Tile, an Avatar, a file icon), a
 * title with an optional second line, and something at the end (a value, a Badge, a chevron).
 * It is a `button`, or a link with `href`; give it a `role` (`radio`, `menuitem`, `option`)
 * where the list around it needs one. Three sizes for menus, cards and sheets.
 */
export const ListRow = forwardRef<HTMLElement, ListRowProps>(function ListRow(
  {
    title,
    description,
    leading,
    meta,
    trailing,
    chevron = false,
    as,
    href,
    target,
    rel,
    size = 'md',
    look = 'plain',
    tone = 'default',
    selected,
    disabled = false,
    flush = false,
    truncate = false,
    role,
    className,
    onClick,
    ...rest
  },
  ref,
) {
  const s = styles as Record<string, string | undefined>;
  const isStatic = as === 'div';
  const link = !isStatic && href != null;
  /** A switch or checkbox row is the one control: a div, so a decorative Switch or Checkbox inside is valid. */
  const control = !isStatic && (role === 'switch' || role === 'checkbox');
  const classes = clsx(
    styles.root,
    s[`size-${size}`],
    s[`look-${look}`],
    tone !== 'default' && s[`tone-${tone}`],
    flush && styles.flush,
    isStatic && styles.static,
    className,
  );
  const press = (event: MouseEvent<HTMLElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  const body = (
    <>
      {leading != null && <span className={styles.leading}>{leading}</span>}
      <span className={styles.text}>
        <Text as="span" size={14} weight={description != null ? 'semiBold' : 'medium'} tone="inherit" truncate={truncate} fullTextOnHover={truncate} className={styles.title}>
          {title}
        </Text>
        {description != null && (
          <Text as="span" size={12} tone="muted" truncate={truncate} fullTextOnHover={truncate} className={styles.description}>
            {description}
          </Text>
        )}
      </span>
      {meta != null && (
        <Text as="span" size={size === 'sm' ? 12 : 14} tone="muted" numeric className={styles.meta}>
          {meta}
        </Text>
      )}
      {trailing != null && <span className={styles.trailing}>{trailing}</span>}
      {chevron && (
        <span className={styles.chevron} aria-hidden="true">
          <IconBase icon={iconChevronRight} size="md" />
        </span>
      )}
    </>
  );
  const keyPress = (event: KeyboardEvent<HTMLElement>) => {
    rest.onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };
  const shared = {
    ...rest,
    role,
    className: classes,
    'data-selected': selected ? '' : undefined,
    ...selectedAttrs(selected, role, link),
    onClick: press,
  };

  if (isStatic) {
    return (
      <div {...rest} ref={ref as Ref<HTMLDivElement>} role={role} className={classes}>
        {body}
      </div>
    );
  }
  if (control) {
    return (
      // role is `switch` or `checkbox`, set by the caller: the row is one focusable control with Space and Enter.
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div {...shared} ref={ref as Ref<HTMLDivElement>} tabIndex={disabled ? -1 : 0} aria-disabled={disabled ? true : undefined} onKeyDown={keyPress}>
        {body}
      </div>
    );
  }
  if (link) {
    return (
      <a {...shared} ref={ref as Ref<HTMLAnchorElement>} href={disabled ? undefined : href} target={target} rel={rel} aria-disabled={disabled ? true : undefined}>
        {body}
      </a>
    );
  }
  return (
    <button {...shared} ref={ref as Ref<HTMLButtonElement>} type="button" disabled={disabled}>
      {body}
    </button>
  );
});
