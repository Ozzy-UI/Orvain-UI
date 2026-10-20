// Shared prop types used across all Orvain components

/**
 * The one size vocabulary every component uses on its `size` prop (and on
 * sub-part props such as `headerSize`). Each component spells out the steps it
 * draws as a literal union (so the docs list the values); a type test keeps
 * every such union inside `Size`. Figma axis values translate as
 * 2X-Small → `2xs`, X-Small / Extra-Small → `xs`, Small → `sm`, Medium → `md`,
 * Large → `lg`, X-Large → `xl`, 2X-Large → `2xl`. Components whose Figma Size
 * axis is in pixels (Avatar, Pagination, …) take pixel numbers instead.
 */
export type Size = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline';

export type ColorScheme = 'light' | 'dark';

export type Intent = 'default' | 'success' | 'warning' | 'error' | 'info';

/** Base props every component accepts */
export interface ComponentBaseProps {
  /** Additional CSS class names */
  class?: string;
  /** Inline styles */
  style?: string | Record<string, string>;
  /** Test ID for automated testing */
  'data-testid'?: string;
}

