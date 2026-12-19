import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { logoLoaders, type LogoName } from '@orvain/assets';
import styles from '@orvain/styles/components/Asset/LogoTile.module.css';
import { AssetBase, type AssetProps } from './Asset';
import { useAssetLoader } from './useAssetLoader';
import { logoTileArt, logoTileBrandInset, logoTileMono, logoTileTone, type LogoAppearance, type LogoTileSize, type LogoTileTone } from './logoTile';

export type { LogoAppearance, LogoTileSize, LogoTileTone } from './logoTile';

export interface LogoProps extends Omit<AssetProps, 'asset'> {
  /** Brand logo name (`google`, `card-visa`). */
  name: LogoName;
  /** `plain` (default): the artwork alone. `tile`: the logo on a squircle app
   *  tile, the way agent blocks and Connected apps show an app. */
  appearance?: LogoAppearance;
  /** `appearance="tile"` only: `xs` 18px, `sm` 24px, `md` 30px (default), `lg` 36px,
   *  `xl` 40px, `2xl` 44px, `3xl` 48px, `4xl` 52px, or `fill`: the tile takes its parent's size and corner radius. */
  tileSize?: LogoTileSize;
  /** `appearance="tile"` only: `light` (a white tile), `ink` (a dark tile, for
   *  marks drawn in black such as GitHub and Figma) or `brand` (the artwork is the
   *  whole tile, such as Stripe's glass tile). Default `auto` picks per logo. */
  tileTone?: LogoTileTone;
  /** `appearance="tile"` only: greys the logo out (an app not in play yet). */
  muted?: boolean;
  /** One-colour mode: the logo is drawn in `currentColor` (plain or on a tile). */
  mono?: boolean;
}

const TILE_SIZE: Record<LogoTileSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
  '2xl': styles.size2xl,
  '3xl': styles.size3xl,
  '4xl': styles.size4xl,
  fill: styles.sizeFill,
};

/** A brand logo, loaded by name (only that logo is downloaded). For synchronous
 *  rendering pass the definition to `<Asset asset={logoGoogle} />`. With
 *  `appearance="tile"` it sits on a squircle app tile. */
export const Logo = forwardRef<SVGSVGElement, LogoProps>(
  ({ name, appearance = 'plain', tileSize = 'md', tileTone = 'auto', muted, mono, className, ...rest }, ref) => {
    const tile = appearance === 'tile';
    const tone = tile ? logoTileTone(name, tileTone) : null;
    const asset = useAssetLoader(logoLoaders, tile ? logoTileArt(name, tone!) : name);
    if (!tile)
      return (
        <AssetBase ref={ref} asset={asset} placeholder={{ width: 28, height: 28 }} className={clsx(mono && styles.monoArt, className)} {...rest} />
      );
    return (
      <span
        className={clsx(
          styles.tile,
          TILE_SIZE[tileSize],
          tone === 'ink' && styles.ink,
          tone === 'brand' && styles.brand,
          tone === 'brand' && logoTileBrandInset(name) && styles.brandInset,
          tone === 'ink' && logoTileMono(name) && styles.mono,
          muted && styles.muted,
          mono && styles.monoArt,
          className,
        )}
        data-tone={tone}
        data-size={tileSize}
      >
        <AssetBase ref={ref} asset={asset} placeholder={{ width: 28, height: 28 }} {...rest} />
      </span>
    );
  },
);

Logo.displayName = 'Logo';

