import { forwardRef } from 'react';
import { IconTile, type IconTileIntent, type IconTileProps } from '../IconTile';
import { CHART_STAT_PROGRESS_ICONS, type TrendIconType } from './icons';

/** Glyph box: `sm` 16px (the set's size), `md` 20px (as used in Chart Key Value v8). */
export type TrendIconSize = 'sm' | 'md';

export interface TrendIconProps
  extends Omit<IconTileProps, 'icon' | 'appearance' | 'size' | 'intent'> {
  /** Figma "Type" (default `auto-conversations`). */
  type?: TrendIconType;
  /** Glyph colour, IconTile intents (default `neutral`). */
  intent?: IconTileIntent;
  /** Default `sm` (16px). */
  size?: TrendIconSize;
}

/** A bare `IconTile` (no surface) showing one of the four chart progress glyphs. */
export const TrendIcon = forwardRef<HTMLSpanElement, TrendIconProps>(
  ({ type = 'auto-conversations', intent = 'neutral', size = 'sm', ...rest }, ref) => (
    <IconTile
      ref={ref}
      appearance="bare"
      icon={CHART_STAT_PROGRESS_ICONS[type]}
      intent={intent}
      size={size}
      {...rest}
    />
  ),
);

TrendIcon.displayName = 'TrendIcon';
