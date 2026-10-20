/** One piece of multi-colour artwork: a logo, flag, emoji, file-type badge or illustration. */
export interface AssetDefinition {
  /** Kebab-case key within its kind (`google-maps`, `us`, `red-heart`). */
  name: string;
  /** Human name (`Google Maps`, `United States`). Use it as the accessible name when the asset carries meaning. */
  label: string;
  viewBox: string;
  /** Natural size in px (the Figma frame). */
  width: number;
  height: number;
  /** Inner SVG markup (everything between <svg> and </svg>). Colours are explicit, so CSS `color` has no effect,
   *  except on one-colour marks drawn with `currentColor`. */
  body: string;
}

/** Loads one asset's module on demand (`logoLoaders.google()`). */
export type AssetLoader = () => Promise<AssetDefinition>;
