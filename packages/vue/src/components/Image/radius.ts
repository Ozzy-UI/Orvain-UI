export type ImageFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
export type ImageRadiusToken = 'none' | 'tag' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
/** A radius token, or a corner in px (scaled by `--orvain-corner-scale`, like token corners). */
export type ImageRadius = ImageRadiusToken | number;

const RADIUS_MAP: Record<ImageRadiusToken, string> = {
  none: '0',
  tag: 'calc(var(--orvain-border-radius-tag) * 1px)',
  sm: 'calc(var(--orvain-border-radius-sm) * 1px)',
  md: 'calc(var(--orvain-border-radius-md) * 1px)',
  lg: 'calc(var(--orvain-border-radius-lg) * 1px)',
  xl: 'calc(var(--orvain-border-radius-xl) * 1px)',
  '2xl': 'calc(var(--orvain-border-radius-2xl) * 1px)',
  full: '9999px',
};

/** CSS value for an Image / ImageFrame radius. */
export const imageRadius = (radius: ImageRadius): string =>
  typeof radius === 'number' ? (radius > 0 ? `calc(${radius}px * var(--orvain-corner-scale, 1))` : '0') : RADIUS_MAP[radius];
