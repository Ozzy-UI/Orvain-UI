/** `line` (default), `area` (a line over a soft gradient), `bars` (mini
 *  columns) or `string`: one string tied between two voices, `data` being
 *  `[start, end]` levels 0–1 (it vibrates hardest near whoever speaks). */
export type SparklineType = 'line' | 'area' | 'bars' | 'string';
/** The point or bar drawn in the accent: the last one, an index, or none (`null`). */
export type SparklineHighlight = 'last' | number | null;
/** How points are joined: straight segments (default) or plateaus (a count held until it changes). */
export type SparklineCurve = 'linear' | 'step';
