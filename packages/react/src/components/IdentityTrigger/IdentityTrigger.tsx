import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconChevronDown, iconSortUpDown } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { Text } from '../Text';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/IdentityTrigger/IdentityTrigger.module.css';

/** Height: `sm` 36 (a 24 or 28 face), `md` 40 (a 32 face), `lg` 64 (a 40 face, card rows). */
export type IdentityTriggerSize = 'sm' | 'md' | 'lg';
/** `plain`: clear until hover. `filled`: a soft fill at rest. `raised`: a white card with a soft shadow. */
export type IdentityTriggerLook = 'plain' | 'filled' | 'raised';
/** The mark at the end: `down` turns over while open, `upDown` is the switcher mark, `none` hides it. */
export type IdentityTriggerChevron = 'down' | 'upDown' | 'none';

export interface IdentityTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'name' | 'children'> {
  /** Who or what you are signed in to: a person, a workspace, a team. */
  name: ReactNode;
  /** A second line: an email, a plan, a role. */
  description?: ReactNode;
  /** The face: an Avatar, a Logo or an Icon Tile, sized for the trigger's `size`. */
  leading?: ReactNode;
  /** After the text, before the chevron: a Badge or a status. */
  trailing?: ReactNode;
  /** Default `down`. */
  chevron?: IdentityTriggerChevron | undefined;
  /** The menu it opens is showing: sets `aria-expanded`, holds the hover tint and turns the chevron. */
  open?: boolean | undefined;
  /** Default `md`. */
  size?: IdentityTriggerSize | undefined;
  /** Corners: `rounded` (sidebars) or `pill` (navbars). Default `rounded`. */
  shape?: 'rounded' | 'pill' | undefined;
  /** Default `plain`. */
  look?: IdentityTriggerLook | undefined;
  /** `inverted` sits on an ink bar. Default `default`. */
  tone?: 'default' | 'inverted' | undefined;
  /** Fills the line, with the chevron at the far end (sidebars, sheets). */
  block?: boolean | undefined;
  /** Only the face shows (a collapsed sidebar, a phone bar); the name still names the button. */
  compact?: boolean | undefined;
}

/**
 * IdentityTrigger: the button that shows who or what you are signed in to and opens the
 * account or workspace menu. A face (Avatar, Logo or Icon Tile), a name, an optional second
 * line and a chevron. It says `aria-haspopup="menu"`; pass `open` while the menu shows.
 */
export const IdentityTrigger = forwardRef<HTMLButtonElement, IdentityTriggerProps>(function IdentityTrigger(
  {
    name,
    description,
    leading,
    trailing,
    chevron = 'down',
    open,
    size = 'md',
    shape = 'rounded',
    look = 'plain',
    tone = 'default',
    block = false,
    compact = false,
    className,
    ...rest
  },
  ref,
) {
  const s = styles as Record<string, string | undefined>;
  return (
    <button
      type="button"
      aria-haspopup="menu"
      {...rest}
      ref={ref}
      className={clsx(
        styles.root,
        s[`size-${size}`],
        s[`look-${look}`],
        shape === 'pill' && styles.pill,
        tone === 'inverted' && styles.inverted,
        block && styles.block,
        compact && styles.compact,
        className,
      )}
      aria-expanded={open}
    >
      {leading != null && <span className={styles.leading}>{leading}</span>}
      {compact ? (
        <VisuallyHidden>{name}</VisuallyHidden>
      ) : (
        <>
          <span className={styles.text} data-identity-text="">
            <Text as="span" size={14} weight={size === 'sm' ? 'medium' : 'semiBold'} tone="inherit" leading={1.2} truncate className={styles.name}>
              {name}
            </Text>
            {description != null && (
              <Text as="span" size={12} tone="inherit" leading={1.2} truncate className={styles.description}>
                {description}
              </Text>
            )}
          </span>
          {trailing != null && <span className={styles.trailing}>{trailing}</span>}
          {chevron !== 'none' && (
            <span className={clsx(styles.chevron, chevron === 'down' && styles.turns)} aria-hidden="true">
              <IconBase icon={chevron === 'upDown' ? iconSortUpDown : iconChevronDown} size={16} strokeWidth={1.6} />
            </span>
          )}
        </>
      )}
    </button>
  );
});
