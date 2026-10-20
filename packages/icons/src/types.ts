export interface IconDefinition {
  name: string;
  viewBox: string;
  /** Inner SVG markup (everything between <svg> and </svg>), outline style. */
  body: string;
}

export type IconRegistry = Record<string, IconDefinition>;

/** @deprecated size prop removed — component is now responsive via viewport media queries */
export type IconSizeToken = never;

/** @deprecated size prop removed — component is now responsive via viewport media queries */
export const iconSizeMap: Record<'sm' | 'md' | 'lg' | 'xl', number> = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

export const defaultIconViewBox = '0 0 24 24';
export const defaultIconStrokeWidth = 1.5;
