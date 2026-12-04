import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Avatar, type AvatarPresence, type AvatarProps, type AvatarSize, type AvatarVariant, type PersonaId } from '../Avatar';
import styles from '@orvain/styles/components/AvatarButton/AvatarButton.module.css';

/** Presence of the person: the Avatar's presence dot on the corner (online green, away amber,
 *  busy red, offline grey). */
export type AvatarButtonPresence = AvatarPresence;

export interface AvatarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Person's name: names the button ("Maya Chen, online") and gives the initials when there is no photo. */
  name?: string;
  /** Photo. Without `src` or `persona` the avatar shows the initials of `name`. */
  src?: string;
  /** Built-in persona (photo, name and colours). */
  persona?: PersonaId;
  /** Avatar variant. Default `image` with a photo or persona, `text` (initials) without. */
  variant?: AvatarVariant;
  /** Avatar diameter in px. Default `32`. */
  size?: AvatarSize;
  /** Presence dot on the avatar's bottom-right corner; announced in the button's name. */
  presence?: AvatarButtonPresence;
  /** Overflow mode: no avatar, a "+n" pill the same height as the avatars of a stack (`count={3}` draws
   *  "+3"). Give it an `aria-label` that says what it opens ("3 more members"). */
  count?: number | string;
  /** Extra props for the inner `<Avatar>` (initials, colours…). */
  avatarProps?: Partial<AvatarProps>;
}

/**
 * AvatarButton — a person's avatar as a button (opens a profile, a menu or a team panel), with an
 * optional presence dot, or the "+n" overflow pill of an avatar stack. Native `<button>`: Enter and Space
 * activate it; it takes `aria-expanded` / `aria-haspopup` for a menu trigger. Hover dims the face a
 * little (never a shadow); focus draws the brand ring, the overflow pill the neutral one.
 */
export const AvatarButton = forwardRef<HTMLButtonElement, AvatarButtonProps>(
  (
    { name, src, persona, variant, size = 32, presence, count, avatarProps, 'aria-label': ariaLabel, className, type = 'button', ...rest },
    ref,
  ) => {
    const isCount = count !== undefined;
    const accessibleName =
      ariaLabel ?? (isCount ? undefined : ([name, presence].filter(Boolean).join(', ') || undefined));
    const resolvedVariant = variant ?? (src || persona ? 'image' : 'text');
    return (
      <button
        ref={ref}
        type={type}
        className={clsx(styles.root, isCount ? styles.count : styles.face, className)}
        data-size={size}
        {...rest}
      >
        {isCount ? (
          <>
            +{count}
            {accessibleName ? <span className={styles.srOnly}>, {accessibleName}</span> : null}
          </>
        ) : (
          <>
            <Avatar
              variant={resolvedVariant}
              size={size}
              aria-hidden
              {...(name !== undefined ? { name } : {})}
              {...(src !== undefined ? { src } : {})}
              {...(persona !== undefined ? { persona } : {})}
              {...(presence !== undefined ? { presence } : {})}
              {...avatarProps}
            />
            {accessibleName ? <span className={styles.srOnly}>{accessibleName}</span> : null}
          </>
        )}
      </button>
    );
  },
);

AvatarButton.displayName = 'AvatarButton';
