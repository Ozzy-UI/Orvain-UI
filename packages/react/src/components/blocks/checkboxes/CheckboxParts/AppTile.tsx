import { clsx } from 'clsx';
import { Logo, type LogoTileSize } from '../../../Asset/Logo';
import { appMark } from './logos';
import tile from '@orvain/styles/components/Asset/LogoTile.module.css';
import { styles } from './styles';

/** An app's logo on the shared Logo tile, by built-in key, or a picture on a white tile. */
export interface AppTileProps {
  app?: string | undefined;
  src?: string | undefined;
  size?: 20 | 22 | 24 | 28 | 36 | 40 | 46 | 52 | undefined;
  className?: string | undefined;
}

/** The asked size on the Logo tile scale (18 / 24 / 30 / 36 / 40 / 48 / 52); 20 and 22 were both drawn at 20px. */
const TILE_SIZE: Record<NonNullable<AppTileProps['size']>, LogoTileSize> = { 20: 'xs', 22: 'xs', 24: 'sm', 28: 'md', 36: 'lg', 40: 'xl', 46: '3xl', 52: '4xl' };
const SIZE_CLASS: Partial<Record<LogoTileSize, string | undefined>> = { xs: tile.sizeXs, sm: tile.sizeSm, md: tile.sizeMd, lg: tile.sizeLg, xl: tile.sizeXl, '3xl': tile.size3xl, '4xl': tile.size4xl };

export function AppTile({ app, src, size = 40, className }: AppTileProps) {
  const mark = appMark(app);
  if (!mark) {
    return (
      <span className={clsx(tile.tile, SIZE_CLASS[TILE_SIZE[size]], styles.tile, styles.tileW, className)} aria-hidden="true">
        {src ? <img src={src} alt="" width={size} height={size} /> : null}
      </span>
    );
  }
  return <Logo name={mark.logo} appearance="tile" tileSize={TILE_SIZE[size]} className={clsx(styles.tile, className)} aria-hidden="true" />;
}
