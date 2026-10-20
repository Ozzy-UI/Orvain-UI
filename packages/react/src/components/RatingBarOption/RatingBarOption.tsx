import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { Asset } from '../Asset';
import { iconRatingHeart, iconRatingStar } from '@orvain/icons';
import { emojiAngry, emojiFrowning, emojiGrinningSmilingEyes, emojiNeutral, emojiSmiling } from '@orvain/assets';
import { ratingHeartFilled, ratingStarFilled } from '../../internal/ratingArtwork';

/* Emoji faces by score, angry (1) → grinning (5): the website's rating faces
   (design-approved website-blocks change; Figma repeats the grinning face). */
const FACES = [emojiAngry, emojiFrowning, emojiNeutral, emojiSmiling, emojiGrinningSmilingEyes];
const faceFor = (value: number) => FACES[Math.min(Math.max(Math.round(value), 1), FACES.length) - 1]!;
import styles from '@orvain/styles/components/RatingBarOption/RatingBarOption.module.css';

/** Figma "Rating Bar Items [1.0]" (5288:271) Type axis. */
export type RatingBarOptionType = 'emoji' | 'number' | 'star' | 'heart';

/**
 * Figma "🖱️ State" axis. `hover` forces the hover look (docs / regression);
 * the natural `:hover` gives the same look on a `default` item.
 */
export type RatingBarOptionState = 'default' | 'hover' | 'selected';

export interface RatingBarOptionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** Cell content. Defaults to 'emoji' (Figma default variant). */
  type?: RatingBarOptionType;
  /** Figma "State" axis. Defaults to 'default'. */
  state?: RatingBarOptionState;
  /** Number shown by type="number". Defaults to 1 (Figma). */
  value?: number;
  /** Image source for type="emoji". Unset: the registry face for `value`
   *  (1 angry, 2 frowning, 3 neutral, 4 smiling, 5 grinning) from @orvain/assets. */
  emoji?: string | undefined;
  /** No hover look and a default cursor (used by a read-only RatingBar). */
  readOnly?: boolean;
}

const typeClass: Record<RatingBarOptionType, string> = {
  emoji: styles.typeEmoji!,
  number: styles.typeNumber!,
  star: styles.typeStar!,
  heart: styles.typeHeart!,
};

/**
 * RatingBarOption — Figma "Rating Bar Items [1.0]" (5288:271), one cell of
 * RatingBar ("Rating Bar [1.0]"). A plain `<button>`: give it an
 * accessible name (`aria-label`) and, inside a group, the role and checked
 * state of its pattern (RatingBar uses `role="radio"` + `aria-checked`).
 */
export const RatingBarOption = forwardRef<HTMLButtonElement, RatingBarOptionProps>(
  ({ type = 'emoji', state = 'default', value = 1, emoji, readOnly = false, className, ...rest }, ref) => {
    const glyph = type === 'heart' ? iconRatingHeart : iconRatingStar;
    const filled = type === 'heart' ? ratingHeartFilled : ratingStarFilled;
    return (
      <button
        ref={ref}
        type="button"
        className={clsx(
          styles.root,
          typeClass[type],
          state === 'hover' && styles.stateHover,
          state === 'selected' && styles.stateSelected,
          readOnly && styles.readOnly,
          className,
        )}
        {...rest}
      >
        {type === 'emoji' &&
          (emoji ? (
            <img className={styles.emoji} src={emoji} alt="" />
          ) : (
            <Asset className={styles.emoji} asset={faceFor(value)} size={20} />
          ))}
        {type === 'number' && (
          <span className={styles.label} aria-hidden="true">
            {value}
          </span>
        )}
        {(type === 'star' || type === 'heart') && (
          <>
            <IconBase className={styles.glyphOutline} icon={glyph} size={20} />
            <IconBase className={styles.glyphSolid} icon={filled} size={20} />
          </>
        )}
      </button>
    );
  },
);

RatingBarOption.displayName = 'RatingBarOption';
