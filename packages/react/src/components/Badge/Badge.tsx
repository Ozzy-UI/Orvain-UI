import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Badge/Badge.module.css';

export type BadgeIntent =
  | 'black'
  | 'brand'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'purple'
  | 'disabled';

export type BadgeAppearance =
  | 'fill'
  | 'tint'
  | 'tintOutline'
  | 'lighter'
  | 'lighterOutline'
  | 'outlineColored'
  | 'outlineColoredIcon'
  /** Card-page "on image" badge: Neutrals/Surface/Clear, no stroke (Spicy Choice, Prime Pick). */
  | 'clear'
  /** Card-page "on image" badge: translucent Neutrals/Overlays/White, white label (Guest Favorite on Vacation v1). */
  | 'overlay'
  /** Pale intent fill with a darker label (dense status chips, stat deltas). */
  | 'soft';

/**
 * Figma "Badges [1.0]" scale (set by variable modes in Figma).
 * `sm` = 24px (Flight Info status), `md` = 26px (the Badge page),
 * `lg` = 32px (the Card page image/footer badges).
 * `xs` = 24px with a 12px label, for dense layouts (code-only step).
 */
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

/** Figma "🧩 Type" axis — the leading/trailing/dot composition. */
export type BadgeType =
  | 'label'      // Type=Label Only
  | 'leftIcon'   // Type=Left Icon
  | 'rightIcon'  // Type=Right Icon
  | 'iconOnly'   // Type=Icon Only      (square 26×26, leading slot fills it)
  | 'numberOnly' // Type=Number Only    (square 26×26, numeric label; widens for 3+ chars)
  | 'withDot'    // Type=With Dot       (3.5px dot in leading slot)
  | 'withDotV2'  // Type=With Dot v2    (5.5px dot incl. 1px ring in leading slot)
  | 'empty';     // Type=Empty          (square 26×26, no content)

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "🎯 Intent" axis. */
  intent?: BadgeIntent;
  /** Figma "🎨 Appearance" axis. */
  appearance?: BadgeAppearance;
  /** Figma "🧩 Type" axis — drives layout and which slot renders. */
  type?: BadgeType;
  /** Figma "💊 Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Figma Badges [1.0] size mode. Default `md` (26px); `xs` 24px with a 12px label, `sm` 24px, `lg` 32px. */
  size?: BadgeSize;
  /**
   * Leading glyph node. Used for `type="leftIcon"` and `type="iconOnly"`.
   * Recolour follows `--bdg-icon` (currentColor on the slot).
   */
  leadingIcon?: ReactNode;
  /** Trailing glyph node. Used for `type="rightIcon"`. */
  trailingIcon?: ReactNode;
  /**
   * Badge label. Required for label/leftIcon/rightIcon/withDot(V2)/numberOnly types.
   * `children` takes precedence when both are set.
   */
  label?: ReactNode;
  /** Badge label. Required for label/leftIcon/rightIcon/withDot* types. */
  children?: ReactNode;
}

const INTENT_CLASS: Record<BadgeIntent, string> = {
  black:    styles.intentBlack!,
  brand:    styles.intentBrand!,
  neutral:  styles.intentNeutral!,
  success:  styles.intentSuccess!,
  warning:  styles.intentWarning!,
  error:    styles.intentError!,
  purple:   styles.intentPurple!,
  disabled: styles.intentDisabled!,
};

const APPEARANCE_CLASS: Record<BadgeAppearance, string> = {
  fill:               styles.appFill!,
  tint:               styles.appTint!,
  tintOutline:        styles.appTintOutline!,
  lighter:            styles.appLighter!,
  lighterOutline:     styles.appLighterOutline!,
  outlineColored:     styles.appOutlineColored!,
  outlineColoredIcon: styles.appOutlineColoredIcon!,
  clear:              styles.appClear!,
  overlay:            styles.appOverlay!,
  soft:               styles.appSoft!,
};

// Inside 1px border (Outline + Coloured *). Tint + Outline / Lighter + Outline
// draw their stroke OUTSIDE the box in Figma — a CSS ring, not this border.
const APPEARANCE_HAS_BORDER: Record<BadgeAppearance, boolean> = {
  fill:               false,
  tint:               false,
  tintOutline:        false,
  lighter:            false,
  lighterOutline:     false,
  outlineColored:     true,
  outlineColoredIcon: true,
  clear:              false,
  overlay:            false,
  soft:               false,
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      intent = 'brand',
      appearance = 'fill',
      type = 'label',
      pill = false,
      size = 'md',
      leadingIcon,
      trailingIcon,
      className,
      label,
      children,
      ...rest
    },
    ref,
  ) => {
    const content = children ?? label;
    const hasLeadingSlot =
      type === 'leftIcon' || type === 'iconOnly' || type === 'withDot' || type === 'withDotV2';
    const hasTrailingSlot = type === 'rightIcon';
    const isSquare = type === 'iconOnly' || type === 'numberOnly' || type === 'empty';
    const showLabel =
      type !== 'iconOnly' && type !== 'empty' && content !== undefined && content !== null;

    // Label-less badges (iconOnly / empty): named ones are exposed as an image so the
    // aria-label is spoken; unnamed ones are decorative and hidden.
    const labelless = type === 'iconOnly' || type === 'empty';
    const named = rest['aria-label'] != null || rest['aria-labelledby'] != null;

    return (
      <span
        ref={ref}
        className={clsx(
          styles.root,
          INTENT_CLASS[intent],
          APPEARANCE_CLASS[appearance],
          pill && styles.pill,
          size === 'lg' && styles.sizeLg,
          size === 'sm' && styles.sizeSm,
          size === 'xs' && styles.sizeXs,
          hasLeadingSlot && styles.hasLeading,
          hasTrailingSlot && styles.hasTrailing,
          isSquare && styles.square,
          APPEARANCE_HAS_BORDER[appearance] && styles.outlineBorder,
          type === 'numberOnly' && styles.numeric,
          className,
        )}
        data-intent={intent}
        data-appearance={appearance}
        data-type={type}
        data-pill={pill || undefined}
        data-size={size}
        role={labelless && named ? 'img' : undefined}
        aria-hidden={labelless && !named ? true : undefined}
        // The disabled intent keeps its dimmed colours (an inactive-state contrast
        // exception), so it is announced as disabled rather than as plain text.
        aria-disabled={intent === 'disabled' ? true : undefined}
        {...rest}
      >
        {hasLeadingSlot && (
          <span className={styles.leading} aria-hidden="true">
            {type === 'withDot' ? (
              <span className={styles.dot} />
            ) : type === 'withDotV2' ? (
              <span className={clsx(styles.dot, styles.dotV2)} />
            ) : (
              leadingIcon
            )}
          </span>
        )}
        {showLabel && <span className={styles.label}>{content}</span>}
        {hasTrailingSlot && (
          <span className={styles.trailing} aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </span>
    );
  },
);

Badge.displayName = 'Badge';
