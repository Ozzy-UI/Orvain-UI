// Shared by Logo (React) and Logo.vue: which tile each logo sits on.
import type { LogoName } from '@orvain/assets';

/** `plain`: the artwork alone. `tile`: the logo on a squircle app tile. */
export type LogoAppearance = 'plain' | 'tile';
/** `xs` 18px · `sm` 24px · `md` 30px · `lg` 36px · `xl` 40px · `2xl` 44px · `3xl` 48px · `fill`: the parent's size and corners. */
export type LogoTileSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | 'fill';
/** `auto` picks per logo; `light` white tile; `ink` dark tile; `brand` the art is the tile. */
export type LogoTileTone = 'auto' | 'light' | 'ink' | 'brand';

/** Marks drawn in black (or that Orvain shows on a dark tile). */
const INK: ReadonlySet<string> = new Set(['github', 'figma', 'vercel', 'x', 'twitter-x', 'threads', 'tiktok', 'apple', 'cursor', 'openai']);
/** Logos whose artwork already is a full app tile. */
const BRAND: ReadonlySet<string> = new Set(['stripe', 'stripe-glass', 'linear', 'app-store']);
/** A tile has its own artwork for these logos: Stripe is always the glass blurple tile. */
const TILE_ART: Readonly<Record<string, LogoName>> = { stripe: 'stripe-glass' };
/** Brand artwork drawn as a tile with a 1.75 / 28 margin round it: scaled up so
 *  the tile is as big as every other tile (Linear, App Store). */
const BRAND_INSET: ReadonlySet<string> = new Set(['linear', 'app-store']);
/** One-colour black marks, redrawn in the ink tile's light colour. */
const MONO: ReadonlySet<string> = new Set(['github', 'vercel', 'x', 'threads', 'apple', 'cursor', 'openai']);

export function logoTileBrandInset(name: LogoName): boolean {
  return BRAND_INSET.has(name);
}

export function logoTileMono(name: LogoName): boolean {
  return MONO.has(name);
}

export function logoTileTone(name: LogoName, tone: LogoTileTone = 'auto'): Exclude<LogoTileTone, 'auto'> {
  if (tone !== 'auto') return tone;
  if (BRAND.has(name)) return 'brand';
  if (INK.has(name)) return 'ink';
  return 'light';
}

export function logoTileArt(name: LogoName, tone: Exclude<LogoTileTone, 'auto'>): LogoName {
  return tone === 'brand' ? (TILE_ART[name] ?? name) : name;
}
