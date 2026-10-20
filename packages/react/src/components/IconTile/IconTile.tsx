import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { iconProfile } from '@orvain/icons';
import styles from '@orvain/styles/components/IconTile/IconTile.module.css';

/**
 * Figma "Style" / "Visual". Key Icons [1.0] (5270:926): `stroke`, `lighter`.
 * `bare`: no surface, border or shadow, and the box shrinks to the glyph slot
 * (Chart Stat Progress Icon [1.0], 7432:62725; Mega Menu Style=Default).
 * Context Menu Icon Container (7315:30620) Visual: `icon-only`, `outline`,
 * `ghost`, `ghost-outline`, `solid`, `solid-outline`, `fancy`.
 * Mega Menu Icon Container (7322:61157) Style: Default → `bare`, Border →
 * `outline`, Border + White Fill → `outline-white`, Ghost → `ghost`, Solid →
 * `solid`, White Fill + Shadow → `white-shadow`, Solid + Shadow → `fancy`.
 */
export type IconTileAppearance =
  | 'stroke'
  | 'lighter'
  | 'bare'
  | 'icon-only'
  | 'outline'
  | 'outline-white'
  | 'white-shadow'
  | 'ghost'
  | 'ghost-outline'
  | 'solid'
  | 'solid-outline'
  | 'fancy';

/**
 * Figma "Intent" (Key Icons): gray, brand, orange, red, green, yellow.
 * Context Menu "Type": Grey/Black → `black`, Grey/Light → `light`, Brand →
 * `brand`, Success → `success`, Warning → `warning`, Error → `error`.
 * Mega Menu "Colors": Grey/Neutrals → `neutral`, Brand → `brand`.
 */
export type IconTileIntent =
  | 'gray'
  | 'brand'
  | 'orange'
  | 'red'
  | 'green'
  | 'yellow'
  | 'black'
  | 'light'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral'
  /** Calendar "Application" 🟣 Brand (Calendar Component Icon Container v1/v2). */
  | 'purple';

/**
 * Named sizes (Key Icons): 2X-Large (64) → 62px box, X-Large 56, Large 48,
 * Medium 40, Small (32) → 28px box.
 * Numeric sizes (Mega Menu / Context Menu icon containers): the number is the
 * box in px; 24px glyph slot, stroke 2 / 1.5 / 1.5 / 1.5 / 1 / 0.8px.
 */
export type IconTileSize =
  | '2xl' | 'xl' | 'lg' | 'md' | 'sm'
  | 60
  | 52
  | 48
  | 40
  /** Calendar Component Icon Container v2: 38px box, 20px glyph. */
  | 38
  | 32
  | 24
  /** Calendar Component Icon Container v1: 20px box, 12px glyph, 6px corners. */
  | 20;

/** Figma "Pill": `circle` (Key Icons, Pill=Yes) or `rounded` square (Pill=No, Context Menu). */
export type IconTileShape = 'circle' | 'rounded';

/** Glyph slot override in px (Context Menu Medium = 20, Small = 16). */
export type IconTileIconSize = 28 | 24 | 20 | 16;

export interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
  /** Registry glyph rendered through `<Icon>` (default: Figma's `Icons/profile`). */
  icon?: IconSource;
  /** Figma "Style" / "Visual" (default `stroke`). */
  appearance?: IconTileAppearance;
  /** Figma "Intent" / "Type" / "Colors" (default `gray`). */
  intent?: IconTileIntent;
  /** Figma "Size" (default `2xl`, the Key Icons default variant). */
  size?: IconTileSize;
  /** Figma "Pill" (default `circle`). `rounded` uses the size's corner radius (12 / 8 / 4px). */
  shape?: IconTileShape;
  /** Glyph slot override; also sets the glyph stroke (16 → 1px, otherwise 1.5px). */
  iconSize?: IconTileIconSize;
  /** Accessible name. Without it the tile is decorative (`aria-hidden`). */
  label?: string;
  /** Replaces the glyph (Mega Menu Type=Logos): an `<img>` or `<svg>` sized to the logo slot. */
  children?: ReactNode;
}

const APPEARANCE_CLASS: Record<IconTileAppearance, string> = {
  stroke: styles.appearanceStroke!,
  lighter: styles.appearanceLighter!,
  bare: styles.appearanceBare!,
  'icon-only': styles.appearanceIconOnly!,
  outline: styles.appearanceOutline!,
  'outline-white': styles.appearanceOutlineWhite!,
  'white-shadow': styles.appearanceWhiteShadow!,
  ghost: styles.appearanceGhost!,
  'ghost-outline': styles.appearanceGhostOutline!,
  solid: styles.appearanceSolid!,
  'solid-outline': styles.appearanceSolidOutline!,
  fancy: styles.appearanceFancy!,
};

const INTENT_CLASS: Record<IconTileIntent, string> = {
  gray: styles.intentGray!,
  brand: styles.intentBrand!,
  orange: styles.intentOrange!,
  red: styles.intentRed!,
  green: styles.intentGreen!,
  yellow: styles.intentYellow!,
  black: styles.intentBlack!,
  light: styles.intentLight!,
  success: styles.intentSuccess!,
  warning: styles.intentWarning!,
  error: styles.intentError!,
  neutral: styles.intentNeutral!,
  purple: styles.intentPurple!,
};

const SIZE_CLASS: Record<IconTileSize, string> = {
  '2xl': styles.size2xl!,
  xl: styles.sizeXl!,
  lg: styles.sizeLg!,
  md: styles.sizeMd!,
  sm: styles.sizeSm!,
  60: styles.size60!,
  52: styles.size52!,
  48: styles.size48!,
  40: styles.size40!,
  32: styles.size32!,
  38: styles.size38!,
  24: styles.size24!,
  20: styles.size20!,
};

const ICON_SIZE_CLASS: Record<IconTileIconSize, string> = {
  28: styles.iconSize28!,
  24: styles.iconSize24!,
  20: styles.iconSize20!,
  16: styles.iconSize16!,
};

/** Glyph slot per size (Figma icon frame). */
const ICON_SIZE: Record<IconTileSize, number> = {
  '2xl': 30,
  xl: 28,
  lg: 24,
  md: 20,
  sm: 16,
  60: 24,
  52: 24,
  48: 24,
  40: 24,
  32: 24,
  38: 20,
  24: 24,
  20: 12,
};

export const IconTile = forwardRef<HTMLSpanElement, IconTileProps>(
  (
    {
      icon = iconProfile,
      appearance = 'stroke',
      intent = 'gray',
      size = '2xl',
      shape = 'circle',
      iconSize,
      label,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const named = Boolean(label);
    return (
      <span
        ref={ref}
        role={named ? 'img' : undefined}
        aria-label={named ? label : undefined}
        aria-hidden={named ? undefined : true}
        className={clsx(
          styles.root,
          APPEARANCE_CLASS[appearance],
          INTENT_CLASS[intent],
          SIZE_CLASS[size],
          shape === 'rounded' && styles.shapeRounded,
          iconSize != null && ICON_SIZE_CLASS[iconSize],
          className,
        )}
        {...rest}
      >
        {children != null ? (
          <span className={styles.content}>{children}</span>
        ) : (
          <IconBase icon={icon} size={iconSize ?? ICON_SIZE[size]} className={styles.icon} />
        )}
      </span>
    );
  },
);

IconTile.displayName = 'IconTile';
