import { forwardRef } from 'react';
import {
  AvatarGroup,
  type AvatarGroupAppearance,
  type AvatarGroupItem,
  type AvatarGroupProps,
} from '../AvatarGroup';

/**
 * @deprecated Use `<AvatarGroup variant="pill" />`. Figma "Size" of the pill: 24 / 32 / 40.
 */
export type CompactAvatarGroupSize = 24 | 32 | 40;

/** @deprecated Use `AvatarGroupAppearance` with `<AvatarGroup variant="pill" />`. */
export type CompactAvatarGroupAppearance = AvatarGroupAppearance;

/** @deprecated Use `AvatarGroupItem` with `<AvatarGroup variant="pill" />`. */
export type CompactAvatarGroupItem = AvatarGroupItem;

/** @deprecated Use `<AvatarGroup variant="pill" />`. The stack options (overlap, ring,
 *  counter, spreadOnHover, motion, nudge) do not apply to the pill. */
export interface CompactAvatarGroupProps
  extends Omit<AvatarGroupProps, 'variant' | 'size' | 'showMore' | 'overlap' | 'ring' | 'counter' | 'spreadOnHover' | 'motion' | 'nudge' | 'avatars'> {
  /** Figma "Size" (avatar diameter in px). Figma default: 40. */
  size?: CompactAvatarGroupSize;
  /** Avatars to show, first on top. */
  avatars?: ReadonlyArray<CompactAvatarGroupItem>;
}

/**
 * @deprecated Use `<AvatarGroup variant="pill" />`: the same pill (Figma "Compact
 * Avatar Group [1.0]"). Kept as a thin wrapper so existing imports keep working.
 */
export const CompactAvatarGroup = forwardRef<HTMLSpanElement, CompactAvatarGroupProps>(
  ({ shadow = true, ...props }, ref) => <AvatarGroup ref={ref} {...props} shadow={shadow} variant="pill" />,
);

CompactAvatarGroup.displayName = 'CompactAvatarGroup';
