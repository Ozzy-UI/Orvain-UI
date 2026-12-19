import { forwardRef } from 'react';
import { IconTile, type IconTileIntent, type IconTileProps } from '../IconTile';
import { trendIntent } from '@orvain/utils';
import { TREND_DIRECTION_ICONS, type TrendIconDirection, type TrendIconType } from './icons';

/** Glyph box: `sm` 16px (the set's size), `md` 20px (as used in Chart Key Value v8). */
export type TrendIconSize = 'sm' | 'md';

export interface TrendIconProps
  extends Omit<IconTileProps, 'icon' | 'appearance' | 'size' | 'intent'> {
  /** Where it went: `up` (trade-up), `down` (trade-down) or `flat` (minus). With no `direction` and no `type` the glyph is trade-up in neutral. */
  direction?: TrendIconDirection;
  /** Lower is better (latency, churn, cost): swaps the success and error colours of `direction`. */
  invert?: boolean;
  /** Figma "Type". `trade-up` and `trade-down` pick the glyph. Prefer `direction`. */
  type?: TrendIconType;
  /** Glyph colour, IconTile intents. Default: from `direction` (up success, down error, flat neutral; `invert` swaps), neutral without one. An explicit `intent` wins. */
  intent?: IconTileIntent;
  /** Default `sm` (16px). */
  size?: TrendIconSize;
}

/** A bare `IconTile` (no surface) showing a trend glyph: up, down or flat, coloured by whether that is good. */
export const TrendIcon = forwardRef<HTMLSpanElement, TrendIconProps>(
  ({ direction, invert = false, type, intent, size = 'sm', ...rest }, ref) => {
    const dir: TrendIconDirection = direction ?? (type === 'trade-down' ? 'down' : 'up');
    return (
      <IconTile
        ref={ref}
        appearance="bare"
        icon={TREND_DIRECTION_ICONS[dir]}
        intent={intent ?? (direction ? trendIntent(direction, invert) : 'neutral')}
        size="sm"
        iconSize={size === 'md' ? 20 : 16}
        {...rest}
      />
    );
  },
);

TrendIcon.displayName = 'TrendIcon';
