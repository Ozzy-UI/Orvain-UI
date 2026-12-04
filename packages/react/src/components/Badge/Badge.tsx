import { titleWhenCut } from '@orvain/utils';
import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, type ChartPaint } from '@orvain/utils';
import { RollText } from '../RollText';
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
  /** Pale intent fill with a darker label (dense status chips; a stat delta is a ChangeSummary). */
  | 'soft'
  /** A dark see-through pill with a blur, for a label sitting on a photo (price, rating, "Guest favourite").
   *  Always a pill, white label, the same in light and dark. The intent does not colour it. */
  | 'onPhoto'
  /** A quiet outlined pill for an ink / black surface that is dark in both themes (a run status in a dark header).
   *  Always a pill with a 12px label. The intent colours the status dot; `warning` also gets an amber wash and edge. */
  | 'onDark'
  /** No fill, stroke or side padding: a dot (or icon) and a word that sit in running text or a table cell. */
  | 'plain';

/**
 * Figma "Badges [1.0]" scale (set by variable modes in Figma).
 * `sm` = 24px (Flight Info status), `md` = 26px (the Badge page),
 * `lg` = 32px (the Card page image/footer badges).
 * `xs` = 24px with a 12px label, for dense layouts (code-only step).
 * `2xs` = 20px with a 12px label, for counts in tabs and lists and tight table cells (code-only step).
 */
export type BadgeSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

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

/** Dot size for `withDot` / `withDotV2`: `sm` (Figma, 3.5 / 5.5px, default) or `md` (6 / 8px, readable in table rows). */
export type BadgeDotSize = 'sm' | 'md';

/**
 * Colour of the `withDot` / `withDotV2` dot: an intent (its content colour,
 * `neutral` = muted grey) or a chart paint such as `green` or `var(--brand-lime)`.
 * The intents win where the names overlap (`neutral`, `purple`).
 */
export type BadgeDotColor = BadgeIntent | ChartPaint;

const DOT_INTENT: Record<BadgeIntent, string> = {
  black:    'var(--orvain-color-content-primary)',
  brand:    'var(--orvain-color-brand-content-default)',
  neutral:  'var(--orvain-color-content-muted)',
  success:  'var(--orvain-color-success-content-default)',
  warning:  'var(--orvain-color-warning-content-default)',
  error:    'var(--orvain-color-error-content-default)',
  purple:   'var(--orvain-color-purple-content-default)',
  disabled: 'var(--orvain-color-content-disabled)',
};

/** How a `count` moves when it changes: `digits` an odometer (each digit slides to its value), `chars` only the changed characters roll in. */
export type BadgeRollCount = 'digits' | 'chars';

/** CSS colour of a `dotColor`. */
function badgeDotColorVar(color: BadgeDotColor): string {
  return color in DOT_INTENT ? DOT_INTENT[color as BadgeIntent] : chartColorVar(color as ChartPaint, 'dot');
}

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "🎯 Intent" axis. */
  intent?: BadgeIntent;
  /** Figma "🎨 Appearance" axis. Defaults to `tint`: a quiet wash with a darker label; `fill` is for counts and alerts that must stand out. */
  appearance?: BadgeAppearance;
  /** Figma "🧩 Type" axis — drives layout and which slot renders. */
  type?: BadgeType;
  /** Figma "💊 Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Figma Badges [1.0] size mode. Default `md` (26px); `2xs` 20px with a 12px label, `xs` 24px with a 12px label, `sm` 24px, `lg` 32px. */
  size?: BadgeSize;
  /**
   * A 6px status dot in front of the label, in the intent's status colour (override with `dotColor`).
   * Works with the label types (`label`, `rightIcon`); the `withDot` types and the square types draw their own slot.
   */
  statusDot?: boolean;
  /**
   * Leading glyph node. Used for `type="leftIcon"` and `type="iconOnly"`.
   * Recolour follows `--bdg-icon` (currentColor on the slot).
   */
  leadingIcon?: ReactNode;
  /** Trailing glyph node. Used for `type="rightIcon"`. */
  trailingIcon?: ReactNode;
  /** `withDot` / `withDotV2`: dot size (default `sm`, as in Figma; `md` = 6px). */
  dotSize?: BadgeDotSize;
  /** `withDot` / `withDotV2`: dot colour, independent of the label's intent (default: the intent's dot). */
  dotColor?: BadgeDotColor | undefined;
  /** `withDot` / `withDotV2`: an animated ring on the dot for live states ("Live"). Static under reduced motion. */
  pulse?: boolean;
  /**
   * Badge label. Required for label/leftIcon/rightIcon/withDot(V2)/numberOnly types.
   * `children` takes precedence when both are set.
   */
  label?: ReactNode;
  /** Badge label. Required for label/leftIcon/rightIcon/withDot* types. */
  children?: ReactNode;
  /** A count as the label (a `label` or children win). Pair it with `rollCount` and `hideZero`. */
  count?: number | undefined;
  /**
   * The `count` rolls to its new figure when it changes (RollText): `true` or `digits` an odometer,
   * `chars` only the changed characters. Screen readers get the plain number once. Still under reduced motion.
   */
  rollCount?: boolean | BadgeRollCount | undefined;
  /**
   * With `count`: at zero the badge closes in place (its width and opacity ease to nothing) and is hidden
   * from assistive tech; it opens again when the count is not zero. No motion under reduced motion.
   */
  hideZero?: boolean | undefined;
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
  onPhoto:            styles.appOnPhoto!,
  onDark:             styles.appOnDark!,
  plain:              styles.appPlain!,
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
  onPhoto:            false,
  onDark:             false,
  plain:              false,
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      intent = 'brand',
      appearance = 'tint',
      type = 'label',
      pill = false,
      size = 'md',
      statusDot = false,
      dotSize = 'sm',
      pulse = false,
      dotColor,
      leadingIcon,
      trailingIcon,
      className,
      label,
      children,
      count,
      rollCount = false,
      hideZero = false,
      style,
      ...rest
    },
    ref,
  ) => {
    // A count is the label when nothing else is; it can roll and close at zero.
    const counting = count != null && children == null && label == null;
    const rollLook: BadgeRollCount | null = !counting || !rollCount ? null : rollCount === 'chars' ? 'chars' : 'digits';
    const closes = counting && hideZero;
    const closed = closes && count === 0;
    const figure = rollLook ? <RollText look={rollLook} value={count as number} className={styles.roll} /> : count;
    const content = counting ? (closes ? <span className={styles.figure}>{figure}</span> : figure) : (children ?? label);
    const hasLeadingSlot =
      type === 'leftIcon' || type === 'iconOnly' || type === 'withDot' || type === 'withDotV2';
    const hasTrailingSlot = type === 'rightIcon';
    const isSquare = type === 'iconOnly' || type === 'numberOnly' || type === 'empty';
    const showLabel =
      type !== 'iconOnly' && type !== 'empty' && content !== undefined && content !== null;

    // Label-less badges (iconOnly / empty): named ones are exposed as an image so the
    // aria-label is spoken; unnamed ones are decorative and hidden.
    const hasStatusDot = statusDot && !hasLeadingSlot && !isSquare;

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
          size === '2xs' && styles.size2xs,
          hasStatusDot && styles.hasStatusDot,
          hasLeadingSlot && styles.hasLeading,
          hasTrailingSlot && styles.hasTrailing,
          isSquare && styles.square,
          APPEARANCE_HAS_BORDER[appearance] && styles.outlineBorder,
          type === 'numberOnly' && styles.numeric,
          dotSize === 'md' && styles.dotMd,
          pulse && styles.pulse,
          closes && styles.hidesZero,
          closed && styles.zero,
          className,
        )}
        data-intent={intent}
        data-appearance={appearance}
        data-type={type}
        data-pill={pill || undefined}
        data-size={size}
        data-status-dot={hasStatusDot || undefined}
        data-dot-size={dotSize === 'md' ? dotSize : undefined}
        data-pulse={pulse || undefined}
        data-zero={closed || undefined}
        role={labelless && named ? 'img' : undefined}
        aria-hidden={(labelless && !named) || closed ? true : undefined}
        // The disabled intent keeps its dimmed colours (an inactive-state contrast
        // exception), so it is announced as disabled rather than as plain text.
        aria-disabled={intent === 'disabled' ? true : undefined}
        style={dotColor ? ({ '--bdg-dot': badgeDotColorVar(dotColor), ...style } as CSSProperties) : style}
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
        {hasStatusDot && <span className={styles.statusDot} aria-hidden="true" />}
        {showLabel && (
          <span className={styles.label} onPointerEnter={titleWhenCut}>
            {content}
          </span>
        )}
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
