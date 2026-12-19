/**
 * The one IconTile vocabulary and size table, shared by the React and Vue
 * components. Class names in the stylesheet are derived from these keys
 * (`appearanceX`, `intentX`, `sizeX`), so adding a name here means adding its
 * class in IconTile.module.css.
 */
export const ICON_TILE_APPEARANCES = ['outline', 'soft', 'solid', 'bare', 'tone'] as const;
export const ICON_TILE_INTENTS = ['neutral', 'brand', 'success', 'warning', 'error', 'purple'] as const;
export const ICON_TILE_SIZES = ['2xl', 'lg', 'sm', 48, 40, 36, 32, 28, 24, 20, 16] as const;
export const ICON_TILE_ICON_SIZES = [24, 20, 16] as const;

export type IconTileAppearanceName = (typeof ICON_TILE_APPEARANCES)[number];
export type IconTileIntentName = (typeof ICON_TILE_INTENTS)[number];
export type IconTileSizeName = (typeof ICON_TILE_SIZES)[number];
export type IconTileIconSizeName = (typeof ICON_TILE_ICON_SIZES)[number];

/** Glyph slot in px per tile size; every box and glyph is on the 4px grid. */
export const ICON_TILE_GLYPH_SIZE: Readonly<Record<IconTileSizeName, number>> = {
  '2xl': 32,
  lg: 24,
  sm: 16,
  48: 24,
  40: 24,
  36: 20,
  32: 24,
  28: 16,
  24: 16,
  20: 12,
  16: 12,
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Builds a name -> class map from a CSS-module object: `prefix + Name`
 * (`intent` + `brand` -> `intentBrand`, `size` + `32` -> `size32`).
 */
export function iconTileClassMap<K extends string | number>(
  styles: Readonly<Record<string, string | undefined>>,
  prefix: string,
  keys: readonly K[],
): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const k of keys) out[k] = styles[prefix + cap(String(k))] ?? '';
  return out;
}
