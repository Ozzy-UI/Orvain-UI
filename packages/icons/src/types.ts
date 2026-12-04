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

/**
 * The icon size scale, in px. `<Icon size="sm" />` is `<Icon size={14} />`; a number still works
 * for any other size (the blocks also draw 13, 15 and 18 as they are).
 */
export const iconSizes = { xs: 12, sm: 14, md: 16, lg: 20, xl: 24 } as const;
export type IconSize = keyof typeof iconSizes;

/**
 * Stroke presets. `regular` (1.5) is the default; `medium` (1.6) is the slightly heavier stroke the
 * navbar, card and progress blocks draw their glyphs with. A number still works.
 */
export const iconStrokes = { regular: 1.5, medium: 1.6 } as const;
export type IconStroke = keyof typeof iconStrokes;

/** A size prop value (a scale step or px) in px. */
export const resolveIconSize = (size: IconSize | number): number =>
  typeof size === 'number' ? size : iconSizes[size];
/** A stroke prop value (a preset or a width) as a width. */
export const resolveIconStroke = (stroke: IconStroke | number): number =>
  typeof stroke === 'number' ? stroke : iconStrokes[stroke];
