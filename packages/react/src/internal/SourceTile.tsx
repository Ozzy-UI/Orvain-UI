import type { LogoName } from '@orvain/assets';
import { clsx } from 'clsx';
import { Logo, type LogoTileSize } from '../components/Asset';
import styles from '@orvain/styles/components/Asset/LogoTile.module.css';

const SIZE: Record<LogoTileSize, string | undefined> = { xs: styles.sizeXs, sm: styles.sizeSm, md: styles.sizeMd, lg: styles.sizeLg, xl: styles.sizeXl, '2xl': styles.size2xl, '3xl': styles.size3xl, '4xl': styles.size4xl, fill: styles.sizeFill };

/** A source's app tile: its Logo tile, or a monogram tile (its first letter on
 *  the light tile) for a site without a logo. Decorative. */
export function SourceTile({ app, monogram, size = 'md', muted, className }: { app?: LogoName | undefined; monogram?: string | undefined; size?: LogoTileSize; muted?: boolean | undefined; className?: string | undefined }) {
  if (app) return <Logo className={className} name={app} appearance="tile" tileSize={size} muted={!!muted} />;
  return (
    <span className={clsx(styles.tile, SIZE[size], styles.monogram, className)} data-size={size} aria-hidden="true">
      {(monogram ?? '·').slice(0, 1)}
    </span>
  );
}
