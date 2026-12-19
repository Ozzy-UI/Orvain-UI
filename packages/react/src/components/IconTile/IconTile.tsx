import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { iconProfile } from '@orvain/icons';
import {
  ICON_TILE_APPEARANCES,
  ICON_TILE_GLYPH_SIZE,
  ICON_TILE_ICON_SIZES,
  ICON_TILE_INTENTS,
  ICON_TILE_SIZES,
  iconTileClassMap,
} from '@orvain/utils';
import styles from '@orvain/styles/components/IconTile/IconTile.module.css';

/**
 * Five looks: `outline` (hairline ring), `soft` (tinted plate), `solid` (filled
 * circle), `bare` (the glyph alone) and `tone` (a solid rounded square in the
 * intent colour, the one look for menu, settings, calendar and alert squares).
 */
export type IconTileAppearance = 'outline' | 'soft' | 'solid' | 'bare' | 'tone';

/** Meaning-based palette, shared by every look. */
export type IconTileIntent = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'purple';

/**
 * Named sizes: `2xl` 64 (the default), `lg` 48, `sm` 28. Numeric sizes are the
 * box in px, all on the 4px grid; the glyph slot comes from the shared table.
 */
export type IconTileSize = '2xl' | 'lg' | 'sm' | 48 | 40 | 36 | 32 | 28 | 24 | 20 | 16;

/** Figma "Pill": `circle` (Key Icons, Pill=Yes) or `rounded` square (Pill=No, Context Menu). */
export type IconTileShape = 'circle' | 'rounded';

/** Glyph slot override in px. */
export type IconTileIconSize = 24 | 20 | 16;

export interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
  /** Registry glyph rendered through `<Icon>` (default: Figma's `Icons/profile`). */
  icon?: IconSource;
  /** Look (default `outline`). */
  appearance?: IconTileAppearance;
  /** Colour (default `neutral`). */
  intent?: IconTileIntent;
  /** Box size (default `2xl`). */
  size?: IconTileSize;
  /** Figma "Pill" (default `circle`). `rounded` uses the size's corner radius. `tone` is always a rounded square. */
  shape?: IconTileShape;
  /** Glyph slot override. */
  iconSize?: IconTileIconSize;
  /** Accessible name. Without it the tile is decorative (`aria-hidden`). */
  label?: string;
  /** Replaces the glyph (Mega Menu Type=Logos): an `<img>` or `<svg>` sized to the logo slot. */
  children?: ReactNode;
}

// The shared table lists exactly the names above; these checks fail to compile if the two drift apart.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
const _tableMatches: [
  Same<(typeof ICON_TILE_APPEARANCES)[number], IconTileAppearance>,
  Same<(typeof ICON_TILE_INTENTS)[number], IconTileIntent>,
  Same<(typeof ICON_TILE_SIZES)[number], IconTileSize>,
  Same<(typeof ICON_TILE_ICON_SIZES)[number], IconTileIconSize>,
] = [true, true, true, true];
void _tableMatches;

const APPEARANCE_CLASS = iconTileClassMap(styles, 'appearance', ICON_TILE_APPEARANCES);
const INTENT_CLASS = iconTileClassMap(styles, 'intent', ICON_TILE_INTENTS);
const SIZE_CLASS = iconTileClassMap(styles, 'size', ICON_TILE_SIZES);
const ICON_SIZE_CLASS = iconTileClassMap(styles, 'iconSize', ICON_TILE_ICON_SIZES);

export const IconTile = forwardRef<HTMLSpanElement, IconTileProps>(
  (
    {
      icon = iconProfile,
      appearance = 'outline',
      intent = 'neutral',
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
          <IconBase icon={icon} size={iconSize ?? ICON_TILE_GLYPH_SIZE[size]} className={styles.icon} />
        )}
      </span>
    );
  },
);

IconTile.displayName = 'IconTile';
