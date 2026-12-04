import { forwardRef, useEffect, useRef, useState, type AnimationEvent, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { enGeneralReactionPicker } from '@orvain/utils';
import type { AssetDefinition } from '@orvain/assets';
import { Asset } from '../Asset';
import { RollText } from '../RollText';
import { rollingCountClass } from '../../internal/rollingCount';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/ReactionPill/ReactionPill.module.css';

export interface ReactionPillProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type' | 'aria-pressed' | 'aria-expanded'> {
  /** The emoji artwork (`emojiRedHeart` from `@orvain/assets`). With `faces`, the artwork of the first face. */
  asset: AssetDefinition;
  /** Plain name of the emoji ("red heart"); it names the pill. */
  label: string;
  /** How many people reacted. */
  count: number;
  /** Your reaction: tinted brand and read as pressed. A second press takes it back. */
  pressed?: boolean | undefined;
  /** Height in px: `28` (default) or `24`, the pill under a chat bubble. */
  size?: 24 | 28 | undefined;
  /** Forces the hover or focus look, for docs and visual tests. */
  state?: 'default' | 'hover' | 'focus' | undefined;
  /**
   * The count rolls: each digit slides to its new value, and the pill pops once when the count
   * changes. Screen readers read the plain figure (the pill's name already says it). No motion
   * under `prefers-reduced-motion`.
   */
  rollCount?: boolean | undefined;
  /** The pill grows in when it mounts (a reaction just added). */
  enter?: boolean | undefined;
  /** The pill shrinks out and ignores input (the last reaction was taken back). Remove it from
   *  the list in `onLeft`, which fires when the motion ends (at once under reduced motion). */
  leaving?: boolean | undefined;
  onLeft?: (() => void) | undefined;
  /**
   * Stacked faces: up to three emoji overlapped in place of the single one, and `count` as the
   * total. The pill is then a disclosure toggle (`aria-expanded`, see `expanded`) that fans the
   * separate reactions out, and `pressed` only tints it. Give it an `aria-label` that says what
   * it opens ("12 reactions, including yours").
   */
  faces?: readonly AssetDefinition[] | undefined;
  /** With `faces`: the fan is open. */
  expanded?: boolean | undefined;
}

/**
 * The count chip that stays under a message after people react: a small emoji and a count.
 * A toggle (`aria-pressed`); yours is tinted brand. It ships with the `ReactionPicker`.
 */
export const ReactionPill = forwardRef<HTMLButtonElement, ReactionPillProps>(
  (
    {
      asset,
      label,
      count,
      pressed = false,
      size = 28,
      state = 'default',
      rollCount = false,
      enter = false,
      leaving = false,
      onLeft,
      faces,
      expanded = false,
      disabled = false,
      className,
      'aria-label': ariaLabel,
      onAnimationEnd,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralReactionPicker);
    // Pop once whenever the count changes; two alternating names restart the animation.
    const previous = useRef(count);
    const [pops, setPops] = useState(0);
    useEffect(() => {
      if (previous.current === count) return;
      previous.current = count;
      if (rollCount) setPops((n) => n + 1);
    }, [count, rollCount]);
    const stacked = faces != null;
    const handleAnimationEnd = (event: AnimationEvent<HTMLButtonElement>) => {
      onAnimationEnd?.(event);
      if (leaving && event.target === event.currentTarget) onLeft?.();
    };
    // Reduced motion plays no animation, so there is no end event to wait for.
    useEffect(() => {
      if (!leaving) return;
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) onLeft?.();
      // eslint-disable-next-line react-hooks/exhaustive-deps -- only the start of the leave matters
    }, [leaving]);
    return (
      <button
        ref={ref}
        type="button"
        className={clsx(
          styles.root,
          state === 'hover' && styles.stateHover,
          state === 'focus' && styles.stateFocus,
          stacked && styles.stacked,
          stacked && pressed && styles.mine,
          enter && styles.enter,
          leaving && styles.leave,
          rollCount && pops > 0 && (pops % 2 ? styles.pop : styles.pop2),
          className,
        )}
        data-size={size === 24 ? 24 : undefined}
        aria-pressed={stacked ? undefined : pressed}
        aria-expanded={stacked ? expanded : undefined}
        aria-label={ariaLabel ?? t(pressed ? 'general.reactionPicker.pillYours' : 'general.reactionPicker.pill', { count, name: label })}
        disabled={leaving || disabled}
        {...rest}
        onAnimationEnd={handleAnimationEnd}
      >
        {stacked ? (
          <span className={styles.faces} aria-hidden="true">
            {faces.slice(0, 3).map((face, i) => (
              <i key={i}>
                <Asset asset={face} size={size === 24 ? 14 : 16} />
              </i>
            ))}
          </span>
        ) : (
          <Asset asset={asset} className={styles.emoji} />
        )}
        <span aria-hidden="true">{rollCount ? <RollText look="digits" value={count} decorative className={rollingCountClass} /> : count}</span>
      </button>
    );
  },
);

ReactionPill.displayName = 'ReactionPill';
